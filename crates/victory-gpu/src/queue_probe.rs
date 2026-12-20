//! Optional wall-clock attribution of *confirmed* empty direct-queue time.
//! Enable with VICTORY_QUEUE_PROBE=1. Each gap belongs to the pulse in
//! which the next signal was sent, like the host's existing clock.
//! No GPU calls, queue locks, allocation or logging from the probe lock.

use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{LazyLock, Mutex, OnceLock};

/// The HLE can reuse its syscall timings without tracing every file read.
pub fn enabled() -> bool {
    static ON: OnceLock<bool> = OnceLock::new();
    *ON.get_or_init(|| std::env::var_os("VICTORY_QUEUE_PROBE").is_some_and(|v| v == "1"))
}

#[derive(Clone, Copy, Default, PartialEq)]
pub(crate) enum Phase {
    // No asynchronous worker observed yet (includes synchronous submits).
    #[default]
    Unknown,
    Empty,
    Blocked,
    Waking,
    Running,
    Present,
}

/// Concurrent activity is reported separately. It may overlap in time
/// with other activities and is not evidence of a dependency.
#[derive(Clone, Copy)]
pub enum Activity {
    Storage,
    Map,
    Sweep,
    Retire,
    Close,
    Submit,
    Relay,
    MapLock,
    MapViews,
    MapBatch,
}

const PHASES: usize = Phase::Present as usize + 1;
const ACTIVITIES: usize = Activity::MapBatch as usize + 1;

#[derive(Default)]
struct Times {
    by_phase: [u64; PHASES],
    overlap: [u64; ACTIVITIES],
    during_empty: [u64; ACTIVITIES],
}

#[derive(Default)]
struct Totals {
    time: Times,
    saved_pages: [u64; 2],
    wall: u64,
    mapping: u64,
    storage: u64,
    count: u64,
    longest: u64,
    over50: u64,
    over250: u64,
}

#[derive(Default)]
struct Probe {
    phase: Phase,
    active: [usize; ACTIVITIES],
    tick: Option<u64>,
    last: Option<u64>,
    gap: Times,
    closed: Totals,
}

impl Probe {
    fn advance(&mut self, now: u64) {
        if let Some(tick) = self.tick.replace(now) {
            let dt = now.saturating_sub(tick);
            self.closed.wall += dt;
            if self.active[Activity::Map as usize] != 0 {
                self.closed.mapping += dt;
            }
            if self.active[Activity::Storage as usize] != 0 {
                self.closed.storage += dt;
            }
        }
        let Some(last) = self.last.as_mut() else { return };
        let dt = now.saturating_sub(*last);
        *last = now;
        self.gap.by_phase[self.phase as usize] += dt;
        for (k, n) in self.active.iter().enumerate() {
            if *n > 0 {
                self.gap.overlap[k] += dt;
                if self.phase == Phase::Empty {
                    self.gap.during_empty[k] += dt;
                }
            }
        }
    }

    fn arrive(&mut self) {
        if self.phase == Phase::Empty || self.phase == Phase::Blocked {
            self.phase = Phase::Waking;
        }
    }

    fn finish(&mut self) {
        if self.last.take().is_none() {
            return;
        }
        let gap = std::mem::take(&mut self.gap);
        let dt: u64 = gap.by_phase.iter().sum();
        let closed = &mut self.closed;
        closed.count += 1;
        closed.longest = closed.longest.max(dt);
        closed.over50 += u64::from(dt >= 50_000) * dt;
        closed.over250 += u64::from(dt >= 250_000) * dt;
        for (out, us) in closed.time.by_phase.iter_mut().zip(gap.by_phase) {
            *out += us;
        }
        for i in 0..ACTIVITIES {
            closed.time.overlap[i] += gap.overlap[i];
            closed.time.during_empty[i] += gap.during_empty[i];
        }
    }
}

static CLOCK: LazyLock<Mutex<Probe>> = LazyLock::new(Mutex::default);

fn update(f: impl FnOnce(&mut Probe, u64)) {
    if enabled() {
        let mut p = CLOCK.lock().unwrap_or_else(|e| e.into_inner());
        let now = crate::host::now_us();
        p.advance(now);
        f(&mut p, now);
    }
}

pub(crate) fn confirmed() {
    update(|p, now| p.last = Some(now));
}

pub(crate) fn sent() {
    update(|p, _| p.finish());
}

pub(crate) fn phase(phase: Phase) {
    update(|p, _| p.phase = phase);
}

pub(crate) fn arrived() {
    update(|p, _| p.arrive());
}

/// Pages that need neither a change of mapping nor a guard update.
pub fn saved_maps(n: usize, clear: bool) {
    update(|p, _| p.closed.saved_pages[usize::from(clear)] += n as u64);
}

/// Host mapping calls from the title and helper threads. Worker durations
/// can overlap. They do not belong in the wall-time partition above.
#[derive(Clone, Copy)]
pub enum MapCall {
    Unmap,
    Split,
    Map,
    Commit,
}

static CALLS: [[AtomicU64; 3]; 4] = [const { [const { AtomicU64::new(0) }; 3] }; 4];

pub fn map_call(call: MapCall, elapsed_ns: u64) {
    let c = &CALLS[call as usize];
    c[0].fetch_add(1, Ordering::Relaxed);
    c[1].fetch_add(elapsed_ns, Ordering::Relaxed);
    c[2].fetch_max(elapsed_ns, Ordering::Relaxed);
}

/// While a scope is alive, charge its wall time at most once, even with
/// multiple streaming workers in the same scope.
#[must_use]
pub struct Scope(Activity);

pub fn enter(activity: Activity) -> Scope {
    update(|p, _| p.active[activity as usize] += 1);
    Scope(activity)
}

impl Drop for Scope {
    fn drop(&mut self) {
        update(|p, _| p.active[self.0 as usize] -= 1);
    }
}

pub(crate) fn line() {
    if !enabled() {
        return;
    }
    let s = {
        let mut p = CLOCK.lock().unwrap_or_else(|e| e.into_inner());
        p.advance(crate::host::now_us());
        std::mem::take(&mut p.closed)
    };
    if let Some(views) = crate::watch::soft() {
        let [noted, spared, realized, reads] = (views.totals)();
        let [guards, aliases] = crate::watch::soft_view_guards();
        tracing::info!(
            "VIctory soft views cumulative noted={noted} spared={spared} realized={realized} reads={reads} guards={guards} aliases={aliases}"
        );
    }
    let [unknown, empty, blocked, waking, running, present] = s.time.by_phase;
    let [io, map, sweep, retire, close, submit, relay, lock, views, batch] = s.time.overlap;
    let [e_io, e_map, e_sweep, e_retire, e_close, e_submit, e_relay, e_lock, e_views, e_batch] = s.time.during_empty;
    let [[un, ut, up], [sn, st, sp], [mn, mt, mp], [cn, ct, cp]] =
        CALLS.each_ref().map(|c| c.each_ref().map(|v| v.swap(0, Ordering::Relaxed)));
    tracing::info!(
        "VIctory queue probe us gaps={} max={} over50={} over250={} unknown={unknown} empty={empty} blocked={blocked} \
         waking={waking} running={running} present={present} io={io} map={map} sweep={sweep} retire={retire} \
         close={close} submit={submit} relay={relay} e_io={e_io} e_map={e_map} e_sweep={e_sweep} e_retire={e_retire} \
         e_close={e_close} e_submit={e_submit} e_relay={e_relay} lock={lock} views={views} batch={batch} \
         e_lock={e_lock} e_views={e_views} e_batch={e_batch} wall={} mapping={} storage={} same_pages={} vacant_pages={} \
         unmap_n={un} unmap_ns={ut} unmap_max_ns={up} split_n={sn} split_ns={st} split_max_ns={sp} \
         map_n={mn} map_ns={mt} map_max_ns={mp} commit_n={cn} commit_ns={ct} commit_max_ns={cp}",
        s.count, s.longest, s.over50, s.over250, s.wall, s.mapping, s.storage, s.saved_pages[0], s.saved_pages[1]
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn phases_partition_only_confirmed_gaps() {
        let mut p = Probe::default();
        p.advance(30);
        p.finish();
        assert_eq!(p.closed.count, 0);
        p.phase = Phase::Empty;
        p.last = Some(50);
        p.advance(110);
        p.arrive();
        p.advance(130);
        p.phase = Phase::Running;
        p.advance(170);
        p.arrive(); // a second item does not preempt work
        p.advance(180);
        p.phase = Phase::Blocked;
        p.advance(198);
        p.phase = Phase::Present;
        p.advance(202);
        p.finish();
        assert_eq!(p.closed.time.by_phase, [0, 60, 18, 20, 50, 4]);
        assert_eq!(p.closed.longest, 152);
        assert_eq!(p.closed.count, 1);
    }

    #[test]
    fn active_wall_time_includes_the_intervals_with_work_on_the_card() {
        let mut p = Probe::default();
        p.advance(100);
        p.active[Activity::Map as usize] = 3;
        p.advance(140);
        p.active[Activity::Map as usize] = 0;
        p.advance(180);
        assert_eq!((p.closed.mapping, p.closed.wall, p.closed.count), (40, 80, 0));
    }

    #[test]
    fn overlap_counts_concurrent_workers_once_and_carries_open_gaps() {
        let mut p = Probe { phase: Phase::Empty, last: Some(10), ..Default::default() };
        p.active[0] = 2;
        p.advance(100);
        p.active[0] -= 1;
        let previous = std::mem::take(&mut p.closed);
        assert_eq!(previous.count, 0);
        p.advance(110);
        p.phase = Phase::Running;
        p.active[1] = 1;
        p.advance(250_010);
        p.finish();
        assert_eq!(p.closed.time.during_empty[0], 100);
        assert_eq!(p.closed.time.overlap[0], 250_000);
        assert_eq!(p.closed.time.overlap[1], 249_900);
        assert_eq!(p.closed.over250, 250_000);
        p.last = Some(250_080);
        p.advance(300_080);
        p.finish();
        assert_eq!(p.closed.over50, 300_000);
        assert_eq!(p.closed.over250, 250_000);
        assert_eq!(p.closed.count, 2);
    }
}
