// Streaming reader for VIctory / Larp tracing logs. One instance per log.
// Only newline-terminated records are committed. A summary can acquire
// telemetry from later records without changing its position in rows.
(() => {
    'use strict';
    const MAX_LINE = 65536;
    const MAX_ROWS = 180;
    const WINDOW_MS = 1500;
    const ANSI = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;
    const STAMP = /\b\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)/;
    const RELEVANT = /ms\/frame|recording per frame|the card's clock per frame|preparing per frame, the submitting thread|video memory as the system counts it|card memory, the system's count|shader writes looked for on the CPU|steps done on the card instead of waiting|shader:?\s+does not translate|A\/B phase|VIctory pulse /i;

    function number(value) {
        if (value == null || value === '') return null;
        const n = Number(value);
        return Number.isFinite(n) ? n : null;
    }

    function read(line, pattern) {
        return number(pattern.exec(line)?.[1]);
    }

    function rate(n, dt) {
        return n !== null && dt > 0 ? n / dt : null;
    }

    function parsePulse(line, t) {
        const fields = Object.create(null);
        for (const match of line.matchAll(/\b([a-z_]+)=(\d+(?:\.\d+)?)(?=\s|$)/g)) {
            fields[match[1]] = number(match[2]);
        }
        const n = fields.frames ?? null;
        const dt = fields.elapsed_us == null ? null : fields.elapsed_us / 1e6;
        if (n === null || dt === null) return null;
        return {
            t, fps: fields.fps ?? null, ms: fields.ms ?? null, prep: fields.prep ?? null,
            copy: fields.copy ?? null, tex: fields.tex ?? null, gpuWait: fields.gpu_wait ?? null,
            back: fields.back ?? null, draw: fields.draws ?? null, dropped: fields.dropped ?? null,
            indirect: fields.indirect ?? null, n, dt, rate: rate(n, dt),
        };
    }

    function summary(line, t, previous, shaderFails) {
        const head = /\b(\d+(?:\.\d+)?) fps,\s*(\d+(?:\.\d+)?) ms\/frame\b/.exec(line);
        if (!head) return null;
        return {
            t, fps: number(head[1]), ms: number(head[2]),
            prep: read(line, /([\d.]+) (?:ms )?preparing:/),
            copy: read(line, /copies ([\d.]+) ms/),
            tex: read(line, /textures ([\d.]+) ms/),
            gpu: read(line, /([\d.]+) (?:ms )?on the GPU/),
            back: read(line, /([\d.]+) (?:ms )?copying back/),
            draw: read(line, /(\d+) draws\/frame/),
            dropped: read(line, /dropped (?:per frame:\s*)?(\d+) without a host pipeline/),
            pending: read(line, /\((\d+) being made\)/),
            indirect: read(line, /(\d+) indirect\b/),
            n: null, dt: previous && t > previous.t ? (t - previous.t) / 1000 : null,
            rate: null, wait: null, own: null, budget: null, shared: null,
            busy: read(line, /the card about ([\d.]+)% busy/),
            idle: null, gpuWait: null, heapWait: null, refresh: null, scanMB: null,
            guard: null, fills: null, shaderFails, ab: null,
        };
    }

    function telemetry(line) {
        if (line.includes('recording per frame')) {
            return {
                n: read(line, /recording per frame \((\d+) frames?\)/),
                wait: read(line, /([\d.]+) ms waiting for pipelines/),
                guard: read(line, /\bguards ([\d.]+) ms/),
            };
        }
        if (line.includes("the card's clock per frame")) {
            return {
                idle: read(line, /nothing of ours queued ([\d.]+) ms/),
                busy: read(line, /the card about ([\d.]+)% busy/),
                gpuWait: read(line, /stood waiting for the card ([\d.]+) ms/),
            };
        }
        if (line.includes('preparing per frame, the submitting thread')) {
            return {
                refresh: read(line, /refreshes ([\d.]+) in \d+ flushes/),
                heapWait: read(line, /at the end ([\d.]+) waiting for the heaps' records/),
            };
        }
        if (line.includes('video memory as the system counts it')) {
            return {
                budget: read(line, /card's own: budget (\d+) Mi?B/),
                own: read(line, /card's own: budget \d+ Mi?B, in use (\d+) Mi?B/),
                shared: read(line, /shared with the card: budget \d+ Mi?B, in use (\d+) Mi?B/),
            };
        }
        if (line.includes("card memory, the system's count")) {
            return {
                own: read(line, /card's own in use (\d+) Mi?B/),
                budget: read(line, /of a budget of (\d+) Mi?B/),
                shared: read(line, /shared with the card in use (\d+) Mi?B/),
            };
        }
        if (line.includes('shader writes looked for on the CPU')) {
            const windows = read(line, /([\d.]+) Mi?B compared in \d+ ranges of windows/);
            const buffers = read(line, /([\d.]+) Mi?B in \d+ ranges of title buffers/);
            // Both counters are reported to tenths of a MiB.
            return { scanMB: windows === null || buffers === null ? null :
                Math.round((windows + buffers) * 10) / 10 };
        }
        if (line.includes('steps done on the card instead of waiting')) {
            return { fills: read(line, /([\d.]+) fills,/) };
        }
        return null;
    }

    globalThis.VictoryParser = class VictoryParser {
        constructor() {
            this.rows = [];
            this.pulse = null;
            this._tail = '';
            this._skip = false;
            this._recent = [];
            this._nearest = new WeakMap();
            this._failed = new Set();
            this._phaseEnd = -Infinity;
            this._lastFill = null;
        }

        push(text) {
            let start = 0;
            while (start < text.length) {
                const newline = text.indexOf('\n', start);
                const end = newline < 0 ? text.length : newline;
                if (this._tail.length + end - start > MAX_LINE) {
                    this._skip = true;
                    this._tail = '';
                }
                if (!this._skip) this._tail += text.slice(start, end);
                if (newline < 0) break;
                if (!this._skip) this._line(this._tail);
                this._tail = '';
                this._skip = false;
                start = newline + 1;
            }
            return this;
        }

        _line(raw) {
            const line = raw.includes('\x1b') ? raw.replace(ANSI, '') : raw;
            if (!RELEVANT.test(line)) return;
            if (/shader:?\s+does not translate/i.test(line)) {
                const hash = /\bhash\s*=\s*["']?(?:0x)?([a-f\d]{16})\b/i.exec(line)?.[1];
                if (hash && this._failed) {
                    this._failed.add(hash.toLowerCase());
                    // An unbounded stream of new hashes cannot be counted
                    // exactly in bounded memory. Report unknown on overflow.
                    if (this._failed.size > 16384) this._failed = null;
                }
                return;
            }
            const stamp = STAMP.exec(line);
            if (!stamp) return;
            const t = Date.parse(stamp[0]);
            if (!Number.isFinite(t)) return;

            if (line.includes('VIctory pulse ')) {
                const pulse = parsePulse(line, t);
                if (pulse) this.pulse = pulse;
                return;
            }
            const phase = /A\/B phase \d+ bits (\d+)\b/.exec(line);
            if (phase) {
                // ab.rs prints the completed phase's mask, before changing it.
                for (const row of this.rows) {
                    if (row.t > this._phaseEnd && row.t <= t) row.ab = number(phase[1]);
                }
                this._phaseEnd = Math.max(this._phaseEnd, t);
                return;
            }
            if (line.includes('ms/frame')) {
                const row = summary(line, t, this.rows[this.rows.length - 1], this._failed?.size ?? null);
                if (!row) return;
                this.rows.push(row);
                if (this.rows.length > MAX_ROWS) this.rows.shift();
                this._nearest.set(row, Object.create(null));
                for (const sample of this._recent) this._attach(row, sample);
                return;
            }
            const fields = telemetry(line);
            if (!fields) return;
            if (fields.fills !== undefined && fields.fills !== null) {
                // Some builds log the counter twice back-to-back. The
                // second swap reads zero even when the first was nonzero.
                if (fields.fills === 0 && this._lastFill !== null && Math.abs(t - this._lastFill) < 50) return;
                this._lastFill = t;
            }
            const sample = { t, fields };
            this._recent.push(sample);
            if (this._recent.length > 64) this._recent.shift();
            // Reports normally arrive five seconds apart. Also handle a
            // timestamp preceding a summary although the line arrived later.
            for (let i = this.rows.length - 1; i >= 0; --i) {
                const row = this.rows[i];
                if (t - row.t >= WINDOW_MS) break;
                this._attach(row, sample);
            }
        }

        _attach(row, sample) {
            const delta = Math.abs(row.t - sample.t);
            if (delta >= WINDOW_MS) return;
            const nearest = this._nearest.get(row);
            for (const [key, value] of Object.entries(sample.fields)) {
                if (value === null || delta >= (nearest[key] ?? Infinity)) continue;
                nearest[key] = delta;
                row[key] = value;
                if (key === 'n') row.rate = rate(value, row.dt);
            }
        }
    };
})();
