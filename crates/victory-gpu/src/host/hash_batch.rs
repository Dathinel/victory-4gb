//! VICTORY_CARD_HASH_BATCH=1. Several short, disjoint runs of one
//! shadow can share one dispatch before a submission. The comparison
//! after its lists always uses the original shader and commands.
//! Mode 2 also packs up to three runs with arbitrary lengths and gaps.

use std::sync::atomic::{AtomicU64, Ordering};
use windows::Win32::Graphics::Direct3D12::*;
use windows::core::s;

use crate::shadow::CardSpan;

static SAVED: AtomicU64 = AtomicU64::new(0);

pub(super) fn saved(n: usize) {
    if n != 0 {
        SAVED.fetch_add(n as u64, Ordering::Relaxed);
    }
}

pub(super) fn report(frames: f64) {
    let saved = SAVED.swap(0, Ordering::Relaxed);
    if saved != 0 {
        tracing::info!(
            "VICTORY_CARD_HASH_BATCH: {:.1} fewer pre-submission dispatches per frame",
            saved as f64 / frames
        );
    }
}

pub(crate) struct Pipeline {
    pub(crate) pso: ID3D12PipelineState,
    wide: bool,
}

pub(super) fn pipeline(device: &ID3D12Device, root: &ID3D12RootSignature) -> Option<Pipeline> {
    if std::env::var_os("VICTORY_RECORD").is_some() {
        return None;
    }
    let wide = match std::env::var("VICTORY_CARD_HASH_BATCH").as_deref() {
        Ok("1") => false,
        Ok("2") => true,
        _ => return None,
    };
    match make(device, root, wide) {
        Ok(pso) => Some(pso),
        Err(e) => {
            tracing::warn!(error = %e, "VICTORY_CARD_HASH_BATCH unavailable, using the original hash passes");
            None
        }
    }
}

pub(crate) fn make(
    device: &ID3D12Device,
    root: &ID3D12RootSignature,
    wide: bool,
) -> windows::core::Result<Pipeline> {
    let mode = if wide { 2 } else { 1 };
    let source = format!("#define VICTORY_CARD_HASH_BATCH {mode}\n{}", super::CARD_COMPARE);
    let bytes = super::compile(&source, s!("main"), s!("cs_5_1"))?;
    // SAFETY: the root is borrowed, as for the original PSO. The object
    // and shader blob outlive the call and both use the same signature.
    let pso = unsafe {
        device.CreateComputePipelineState(&D3D12_COMPUTE_PIPELINE_STATE_DESC {
            pRootSignature: std::mem::transmute_copy(root),
            CS: D3D12_SHADER_BYTECODE {
                pShaderBytecode: bytes.as_ptr().cast(),
                BytecodeLength: bytes.len(),
            },
            ..Default::default()
        })?
    };
    #[cfg(feature = "diagnostics")]
    super::name(&pso, || crate::replay::play::COMPARE.into());
    Ok(Pipeline { pso, wide })
}

struct Batch {
    constants: [u32; 6],
    groups: u32,
    runs: usize,
}

/// Last valid piece. Even rounding the last group's end up to 16 bytes
/// must fit in the shader's 32-bit byte addresses.
fn limit(runs: &[CardSpan], size: u32) -> Option<u32> {
    let first = runs.first()?;
    if runs.len() < 2 || first.skew >= 65536 || size & 15 != 0 {
        return None;
    }
    let limit = size.checked_sub(1)?.checked_add(first.skew)? >> 16;
    (limit < 65535).then_some(limit)
}

/// Take whole runs only, in their original order. In mode 0 neither the
/// piece count nor the result address is read by the ordinary shader.
/// Use their eight bytes for offsets 0..=127 relative to the first piece.
/// The top bit of out_at marks this encoding.
fn pack(runs: &[CardSpan], size: u32) -> Option<Batch> {
    let limit = limit(runs, size)?;
    let first = &runs[0];
    let mut offsets = [0u8; 8];
    let mut groups = 0usize;
    let mut count = 0;
    let mut next = first.first;
    for span in runs {
        if span.skew != first.skew || span.first < next || span.pieces == 0
            || span.pieces as usize > offsets.len() - groups
        {
            break;
        }
        let Some(end) = span.first.checked_add(span.pieces) else { break };
        if end - 1 > limit || end - 1 - first.first > 127 {
            break;
        }
        for piece in span.first..end {
            offsets[groups] = (piece - first.first) as u8;
            groups += 1;
        }
        next = end;
        count += 1;
    }
    if count < 2 {
        return None;
    }
    let [a, b, c, d, e, f, g, h] = offsets;
    let low = u32::from_le_bytes([a, b, c, d]);
    let high = u32::from_le_bytes([e, f, g, h]) | 0x8000_0000;
    Some(Batch {
        constants: [first.first, first.skew, size, low, high, 0],
        groups: groups as u32,
        runs: count,
    })
}

/// In the wide variant only, bit 31 of first distinguishes the two
/// cumulative group boundaries and two cumulative gaps (16 bits each).
/// One group per actual piece. No extra groups for the gaps. Both group
/// counts and offsets are bounded by the 65535 pieces of a legal span.
const WIDE: u32 = 1 << 31;

fn pack_wide(runs: &[CardSpan], size: u32) -> Option<Batch> {
    let short = pack(runs, size);
    if short.as_ref().is_some_and(|b| b.runs >= 3) {
        return short;
    }
    let limit = limit(runs, size)?;
    let first = &runs[0];
    let mut ends = [65535u32; 2];
    let mut gaps = [0u32; 2];
    let mut groups = 0;
    let mut count = 0;
    let mut next = first.first;
    for span in runs.iter().take(3) {
        if span.skew != first.skew || span.first < next || span.pieces == 0 {
            break;
        }
        let Some(end) = span.first.checked_add(span.pieces) else { break };
        if end - 1 > limit {
            break;
        }
        if count != 0 {
            ends[count - 1] = groups;
            gaps[count - 1] = span.first - first.first - groups;
        }
        next = end;
        groups += span.pieces;
        count += 1;
    }
    if count < 2 || short.as_ref().is_some_and(|b| b.runs >= count) {
        return short;
    }
    let boundaries = ends[0] | (ends[1] << 16);
    let skipped = gaps[0] | (gaps[1] << 16);
    Some(Batch {
        constants: [first.first | WIDE, first.skew, size, boundaries, skipped, 0],
        groups,
        runs: count,
    })
}

/// # Safety
/// The list and descriptors are ready for card_pass in mode 0. All
/// spans belong to that same buffer. If a pipeline is supplied, they are
/// disjoint and that PSO is bound. Never combine passes across bindings.
pub(crate) unsafe fn record(
    list: &ID3D12GraphicsCommandList,
    runs: &[CardSpan],
    size: u32,
    pipeline: Option<&Pipeline>,
) -> usize {
    let Some(pipeline) = pipeline else {
        for run in runs {
            // SAFETY: the caller's original buffer, one ordinary pass.
            unsafe { super::card_pass(list, run, size, 0, 0) };
        }
        return runs.len();
    };
    let mut left = runs;
    let mut issued = 0;
    while let Some(run) = left.first() {
        let batch = if pipeline.wide { pack_wide(left, size) } else { pack(left, size) };
        if let Some(batch) = batch {
            // SAFETY: these are the original pieces, each once. The
            // marker is only sent to a PSO that understands this layout.
            unsafe {
                list.SetComputeRoot32BitConstants(0, 6, batch.constants.as_ptr().cast(), 0);
                list.Dispatch(batch.groups, 1, 1);
            }
            left = &left[batch.runs..];
        } else {
            // SAFETY: the variant also accepts the original mode 0.
            unsafe { super::card_pass(list, run, size, 0, 0) };
            left = &left[1..];
        }
        issued += 1;
    }
    issued
}

#[cfg(test)]
mod tests {
    use super::*;

    fn span(first: u32, pieces: u32) -> CardSpan {
        CardSpan { first, pieces, skew: 7, from: 0, to: 0 }
    }

    fn decoded(batch: Batch) -> Vec<u32> {
        let [first, _, _, low, high, mode] = batch.constants;
        assert_eq!(mode, 0);
        if first & WIDE != 0 {
            return (0..batch.groups)
                .map(|i| {
                    let gap = if i < (low & 65535) {
                        0
                    } else if i < (low >> 16) {
                        high & 65535
                    } else {
                        high >> 16
                    };
                    (first & 65535) + i + gap
                })
                .collect();
        }
        assert_ne!(high & 0x8000_0000, 0);
        (0..batch.groups)
            .map(|i| {
                let word = if i < 4 { low } else { high };
                first + ((word >> ((i % 4) * 8)) & 127)
            })
            .collect()
    }

    #[test]
    fn wide_runs_preserve_gaps_at_the_upper_address_limit() {
        // span() uses seven bytes of skew. At exactly 65535 * 64 KiB
        // those bytes would require a 65536th piece, which must fall back.
        let boundary = 65535u32 << 16;
        let size = boundary - 16;
        let ranges = [span(0, 18), span(235, 12), span(65530, 5)];
        assert!(pack_wide(&ranges, boundary).is_none());
        let aligned = ranges.map(|s| CardSpan { skew: 0, ..s });
        assert_eq!(pack_wide(&aligned, boundary).unwrap().runs, 3);
        for count in 2..=3 {
            let b = pack_wide(&ranges[..count], size).unwrap();
            assert_eq!(b.runs, count);
            assert_ne!(b.constants[0] & WIDE, 0);
            let want: Vec<_> = ranges[..count].iter().flat_map(|s| s.first..s.first + s.pieces).collect();
            assert_eq!(decoded(b), want);
        }
        for invalid in [
            span(1, 19), span(22, 0), span(65534, 2), span(u32::MAX, 3),
            CardSpan { skew: 19, ..span(22, 2) },
        ] {
            assert!(pack_wide(&[ranges[0], invalid], size).is_none());
        }
        assert!(pack_wide(&ranges, u32::MAX - 15).is_none());
        assert!(pack_wide(&ranges, size + 1).is_none());
    }

    #[test]
    fn wide_uses_existing_short_batches_when_they_cover_more_runs() {
        let runs = [span(7, 1), span(15, 2), span(33, 1), span(127, 2)];
        let b = pack_wide(&runs, 130 << 16).unwrap();
        assert_eq!(b.runs, 4);
        assert_eq!(b.constants, pack(&runs, 130 << 16).unwrap().constants);
        assert_eq!(decoded(b), [7, 15, 16, 33, 127, 128]);
    }

    #[test]
    fn encodes_whole_runs_and_the_last_byte_with_the_marker() {
        let pieces = [span(2, 2), span(6, 3), span(10, 2), span(129, 1), span(131, 1)];
        let b = pack(&pieces, 132 << 16).unwrap();
        assert_eq!((b.runs, b.groups), (4, 8));
        assert_eq!(&b.constants[..3], &[2, 7, 132 << 16]);
        assert_eq!(decoded(b), [2, 3, 6, 7, 8, 10, 11, 129]);
    }

    #[test]
    fn falls_back_at_boundaries_and_on_incompatible_descriptions() {
        let size = 256 << 16;
        let pair = [span(1, 1), span(3, 1)];
        for count in [0, 1] {
            assert!(pack(&pair[..count], size).is_none());
        }
        for other in [
            span(0, 1), span(1, 1), span(3, 0), span(3, 8), span(129, 1),
            span(u32::MAX, 1), CardSpan { skew: 8, ..span(3, 1) },
        ] {
            assert!(pack(&[pair[0], other], size).is_none());
        }
        for invalid in [0, 1, 2 << 16, u32::MAX - 15] {
            assert!(pack(&pair, invalid).is_none());
        }
        // A short tail in the last piece still belongs to the copy.
        assert!(pack(&pair, 3 << 16).is_some());
    }

    #[test]
    fn every_subset_keeps_its_order_and_all_its_holes() {
        for mask in 0..4096u32 {
            let expected: Vec<_> = (0..12u32).filter(|&n| mask & (1 << n) != 0).collect();
            let runs: Vec<_> = expected.iter().map(|&i| span(i, 1)).collect();
            let mut left = runs.as_slice();
            let mut got = Vec::new();
            while let Some(first) = left.first() {
                if let Some(b) = pack(left, 12 << 16) {
                    left = &left[b.runs..];
                    got.extend(decoded(b));
                } else {
                    got.push(first.first);
                    left = &left[1..];
                }
            }
            assert_eq!(got, expected);
        }
    }
}
