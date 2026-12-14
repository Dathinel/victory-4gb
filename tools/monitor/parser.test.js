// node work/monitor9/parser.test.js
'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
require('./parser.js');
const Parser = globalThis.VictoryParser;
const start = Date.parse('2026-12-14T15:58:50.000Z');
function log(ms, body) {
    return new Date(start + ms).toISOString() + '  INFO victory_gpu::host: ' + body + '\r\n';
}
const summary = '16.2 fps, 61.8 ms/frame (47.3 preparing: copies 14.3 ms 47.1 MB, textures 3.6 ms 22.3 MB; 2.8 on the GPU; 11.3 copying back 4.9 MB), 3529 draws/frame, dropped 104 without a host pipeline (0 being made) and 499 indirect; heap buffers 1.0 passes 2.0 ms';
const clock = "the card's clock per frame: nothing of ours queued 1.7 ms (the card about 97% busy by this count), 1.6 ms of that while the submitting thread was working (the card idle behind us), the rest while the title had not submitted; the submitting thread stood waiting for the card 2.8 ms";
const prep = "preparing per frame, the submitting thread: 7.0 ms asking the write watch (0.6 of them finding what to ask), 2.9 putting the title's bytes under flights' writes, 22.9 in the lists' steps (refreshes 11.2 in 48 flushes of 5167, 4385 of them known to copy nothing), 2.7 snapshots; at the end 4.3 waiting for the heaps' records";
const record = 'recording per frame (83 frames): 27769 list calls 162.3 ms (all recording threads); 0.0 ms waiting for pipelines; dynamic slots: 8996 tables asked; 30.8 MB compared back; sparse reads 0.0 ms; guards 6.5 ms; 0.0 MB copied whole';
const mem = "video memory as the system counts it, with the memory line: the card's own: budget 3367 MB, in use 3123 MB, 1782 MB could still be reserved, 0 MB reserved; the PC's shared with the card: budget 11428 MB, in use 4677 MB";
const scan = "shader writes looked for on the CPU per frame: 0.3 MB compared in 2 ranges of windows outside buffers (0.1 MB snapshotted), 29.4 MB in 397 ranges of title buffers' copies (25.3 MB snapshotted)";
const fills = 'steps done on the card instead of waiting for flights, per frame (VICTORY_CARD_STEPS=1): 2.25 fills, 0.00 buffer copies, 0.1 KB; 0.00 submissions refused and waited';
const pulse = 'VIctory pulse frames=16 elapsed_us=1010833 fps=15.828 ms=63.177 prep=48.20 copy=16.22 tex=5.47 gpu_wait=0.15 back=11.00 draws=3400 dropped=88 indirect=490';
const fail = 'shader does not translate; its pipelines\' draws are dropped stage="compute" hash=02384a60fda6f2d0 error=unsupported';

test('script loads without Node globals and consumes partial ANSI and CRLF one character at a time', () => {
    const browser = {};
    vm.runInNewContext(fs.readFileSync(require.resolve('./parser.js'), 'utf8'), browser);
    const p = new browser.VictoryParser();
    const text = '\x1b[2m' + log(0, summary).replace('Z', '000Z\x1b[0m').replace('fps', '\x1b[32mfps\x1b[0m');
    for (const ch of text.slice(0, -1)) p.push(ch);
    assert.equal(p.rows.length, 0);
    p.push('\n');
    assert.equal(p.rows.length, 1);
    assert.equal(p.rows[0].t, start);
    assert.equal(p.rows[0].fps, 16.2);
    assert.equal(p.rows[0].rate, null);
});

test('full row, closest per metric, duplicate fills and last-row updates', () => {
    const p = new Parser();
    p.push(log(0, summary) + log(100, fail) + log(4010, clock.replace('97%', '2%')) +
        log(4990, prep) + log(4991, fills) + log(4992, fills.replace('2.25', '0.00')) +
        log(4995, scan) + log(5000, summary));
    const row = p.rows[1];
    assert.equal(row.busy, 2);
    assert.equal(row.rate, null);
    p.push(log(5004, clock) + log(5005, record) + log(5018, mem) +
        log(6010, prep.replace('4.3', '8.0')) + log(6011, clock.replace('97%', '1%')));
    assert.deepEqual(row, {
        t: start + 5000, fps: 16.2, ms: 61.8, prep: 47.3, copy: 14.3, tex: 3.6,
        gpu: 2.8, back: 11.3, draw: 3529, dropped: 104, pending: 0, indirect: 499,
        n: 83, dt: 5, rate: 83 / 5, wait: 0, own: 3123, budget: 3367, shared: 4677,
        busy: 97, idle: 1.7, gpuWait: 2.8, heapWait: 4.3, refresh: 11.2,
        scanMB: 29.7, guard: 6.5, fills: 2.25, shaderFails: 1, ab: null,
    });
});

test('no diagnostics, expired measurements and zero-duration intervals do not fabricate FPS', () => {
    const p = new Parser().push(log(0, clock) + log(1500, summary) + log(3000, record));
    const row = p.rows[0];
    for (const key of ['n','rate','dt','wait','guard','own','budget','shared','busy','idle','gpuWait','fills','ab']) {
        assert.equal(row[key], null, key);
    }
    p.push(log(8000, summary) + log(8000, summary) + log(8002, record));
    assert.equal(p.rows[2].n, 83);
    assert.equal(p.rows[2].dt, null);
    assert.equal(p.rows[2].rate, null);
});

test('A/B reports describe the phase just closed, failures are distinct hashes over the fragment', () => {
    const p = new Parser();
    p.push(log(5, fail) + log(8, fail.toUpperCase()) + log(5000, summary) +
        log(6000, 'A/B phase 0 bits 0 on []: 60 frames, mean 80.0 ms') +
        log(7000, 'first bind hash=aaaaaaaaaaaaaaaa') +
        log(7010, 'shader: does not translate, its pipelines\' draws are dropped hash=aaaaaaaaaaaaaaaa') +
        log(10000, summary) + log(12000, 'A/B phase 1 bits 1 on [VICTORY_RELAY_EACH]: 73 frames') +
        log(15000, summary));
    assert.deepEqual(p.rows.map(r => r.ab), [0, 1, null]);
    assert.deepEqual(p.rows.map(r => r.shaderFails), [1, 2, 2]);
});

test('Larp frame line, optional ms units and short memory format', () => {
    const p = new Parser().push(log(0, '15.0 fps, 66.7 ms/frame (40.0 ms preparing: copies 4.2 ms 0.1 MB; 3.0 ms on the GPU; 8.7 ms copying back 0.0 MB), 2143 draws/frame; dropped per frame: 11 without a host pipeline (2 being made), 10 indirect executions; the card about 78% busy').replace('victory_gpu', 'larp_gpu') +
        log(1, "card memory, the system's count: the card's own in use 3242 MB of a budget of 3500 MB, the PC's shared with the card in use 4826 MB of 11200 MB"));
    const r = p.rows[0];
    assert.deepEqual([r.prep,r.copy,r.tex,r.gpu,r.back,r.draw,r.dropped,r.pending,r.indirect,r.busy,r.own,r.budget,r.shared],
        [40,4.2,null,3,8.7,2143,11,2,10,78,3242,3500,4826]);
});

test('pulse has its own clock, never changes summary intervals or rows', () => {
    const p = new Parser();
    assert.equal(p.pulse, null);
    p.push(log(0, summary) + log(1000, pulse));
    assert.deepEqual(p.pulse, {
        t: start + 1000, fps: 15.828, ms: 63.177, prep: 48.20, copy: 16.22, tex: 5.47,
        gpuWait: 0.15, back: 11.00, draw: 3400, dropped: 88, indirect: 490,
        n: 16, dt: 1.010833, rate: 16 / 1.010833,
    });
    p.push(log(2000, pulse.replace('1010833', '0')) + log(5000, summary));
    assert.equal(p.pulse.rate, null);
    assert.equal(p.rows.length, 2);
    assert.equal(p.rows[1].dt, 5);
    assert.equal(p.rows[1].n, null);
});

test('rolling limit, malformed or oversize lines, arbitrary chunk boundaries', () => {
    const p = new Parser();
    p.push('x'.repeat(65536)).push(log(0, summary));
    p.push('bad timestamp ' + summary + '\n');
    assert.equal(p.rows.length, 0);
    for (let i = 0; i <= 180; ++i) {
        const text = log(i * 5000, summary) + log(i * 5000 + 1, record);
        for (let j = 0; j < text.length; j += 37) p.push(text.slice(j,j+37));
    }
    assert.equal(p.rows.length, 180);
    assert.equal(p.rows[0].t, start + 5000);
    assert.equal(p.rows[0].dt, 5);
    assert.equal(p.rows[179].rate, 83 / 5);
});
