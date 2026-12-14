//! Frame spacing at the host present counter, before rounding FPS. This
//! is not scanout time. Record no driver queries and no per-draw events.
use std::time::{Duration, Instant};

#[derive(Default)]
pub(super) struct Spacing {
    previous: Option<Instant>,
    us: Vec<u32>,
}

impl Spacing {
    pub(super) fn presented(&mut self, now: Instant) {
        if let Some(prev) = self.previous.replace(now) {
            self.add(now.duration_since(prev));
        }
    }

    fn add(&mut self, duration: Duration) {
        // Round up so a frame even one tick over 50 ms is counted late.
        self.us.push(duration.as_nanos().div_ceil(1_000).min(u128::from(u32::MAX)) as u32);
    }

    pub(super) fn report(&mut self) -> String {
        let n = self.us.len();
        if n == 0 {
            return String::new();
        }
        let within = self.us.iter().filter(|&&us| us <= 50_000).count();
        let worst = self.us.iter().copied().max().unwrap_or_default();
        let p90 = *self.us.select_nth_unstable((9 * n).div_ceil(10) - 1).1;
        self.us.clear();
        format!(" frame_samples={n} within_50ms={within} p90_us={p90} max_us={worst}")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn measures_between_presentations_including_the_report_boundary() {
        let mut spacing = Spacing::default();
        let start = Instant::now();
        spacing.presented(start);
        assert_eq!(spacing.report(), "");
        spacing.presented(start + Duration::from_millis(50));
        assert_eq!(spacing.report(), " frame_samples=1 within_50ms=1 p90_us=50000 max_us=50000");
        spacing.presented(start + Duration::from_nanos(100_000_001));
        assert_eq!(spacing.report(), " frame_samples=1 within_50ms=0 p90_us=50001 max_us=50001");
        assert_eq!(spacing.report(), "");
    }

    #[test]
    fn percentile_is_nearest_rank_over_individual_present_intervals() {
        let mut spacing = Spacing::default();
        for ms in [70, 25, 28, 56, 44, 61, 45, 36, 48, 50] {
            spacing.add(Duration::from_millis(ms));
        }
        assert_eq!(spacing.report(), " frame_samples=10 within_50ms=7 p90_us=61000 max_us=70000");
    }
}
