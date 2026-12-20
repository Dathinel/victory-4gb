//! Advisory texture priorities for the character shaders whose record
//! layout State::slots_text describes. Read only the observed index fields.
//! The normal texture pass still checks mapping, ownership and all budgets.

use super::{ResourceType, Root, RootType, State, This, UsedResource, View};
use crate::descriptor::host::buffer_range;

fn read<const N: usize>(base: u64, len: u64, offset: u64) -> Option<[u8; N]> {
    if base == 0 || offset.checked_add(N as u64)? > len {
        return None;
    }
    let at = base.checked_add(offset)?;
    at.checked_add(N as u64)?;
    let mut data = [0; N];
    crate::host::read_into(at as *const u8, &mut data).then_some(data)
}

// Only the 06d8 material observed with seven identical rows and a
// distinct last pair. Its second column is M+1940+16*i. The shader's
// selector varies per pixel, so this is a hint, never a binding.
fn cloth_pairs(rows: &[u8; 128]) -> Option<[[u32; 2]; 2]> {
    let first = &rows[..16];
    let last = &rows[112..];
    if !rows[16..112].chunks_exact(16).all(|row| row == first)
        || first[8..] != last[8..] || first[8..12] == [0; 4] || first[12..] != [0; 4]
    {
        return None;
    }
    let pair = |row: &[u8]| [
        u32::from_le_bytes(row[0..4].try_into().unwrap()),
        u32::from_le_bytes(row[4..8].try_into().unwrap()),
    ];
    let [a, b] = pair(first);
    let [c, d] = pair(last);
    let ids = [a, b, c, d];
    if ids.iter().enumerate().any(|(i, &id)| id == 0 || ids[..i].contains(&id)) {
        return None;
    }
    Some([[c, d], [a, b]])
}

// The texture queue prepends recent hints in reverse order. For the
// 06d8 shirt material only, try its first sample before its other three
// inputs. Keep their relative order, and leave ambiguous records alone.
fn material_order(pixel: &str, mut indices: [u32; 4], first: bool) -> [u32; 4] {
    if first && pixel == "06d8cea6aafd5613"
        && indices[0] != 0 && !indices[1..].contains(&indices[0])
    {
        indices.rotate_left(1);
    }
    indices
}

// Global-buffer word positions observed as texture views on the two
// cabin cameras. Prioritize the color views last (ped_front reverses
// the hints). Unknown shaders and other fields are never scanned here.
fn surface_fields(pixel: &str) -> &'static [usize] {
    match pixel {
        "6695d7f5e3f6d351" => &[0, 7, 6],
        "46395a33fdf2a3fa" | "a402e650d0acbc92" => &[2, 5, 6, 4],
        "dcd05f8eed112e8f" | "f58107b101e680fb" => &[4, 6, 1, 0],
        "818a9a0ec6a53abb" | "94d281151ca58b4f" => &[2],
        _ => &[],
    }
}

fn surface_slots(record: &[u8], fields: &[usize]) -> Option<([u32; 4], usize)> {
    let mut slots = [0; 4];
    let mut count = 0;
    for &word in fields {
        let bytes = record.get(word.checked_mul(4)?..)?.get(..4)?;
        let slot = u32::from_le_bytes(bytes.try_into().ok()?);
        if slot != 0 && slot != u32::MAX && !slots[..count].contains(&slot) {
            *slots.get_mut(count)? = slot;
            count += 1;
        }
    }
    (count != 0).then_some((slots, count))
}

pub(super) fn note(state: &State, pixel: &str, used: &[UsedResource]) -> Option<()> {
    // M[0..4] and G+0x2c were missing in the same shot before the
    // character's shirt appeared. Never assume this layout for other PSs.
    let (material, fields) = match pixel {
        "06d8cea6aafd5613" | "1b76b94a7050f184" | "ee8a444586dfe30d" => (true, &[][..]),
        "398971d1222d8f95" => (false, &[][..]),
        _ if crate::opt_in!("VICTORY_PED_SURFACES") => {
            let fields = surface_fields(pixel);
            if fields.is_empty() {
                return None;
            }
            (false, fields)
        }
        _ => return None,
    };
    let heap = state.heaps.iter().copied().filter(|&h| h != 0)
        .map(|h| crate::descriptor::heap(h as This)).find(|h| !h.samplers())?;
    let roots = state.roots_ref(false);
    let entry = |slot: u8, word: u32, kind: ResourceType| -> Option<View> {
        if !used.iter().any(|u| u.root == RootType::Table && u.kind == kind
            && u.slot == slot && u.table_offset_dwords == word) {
            return None;
        }
        let Root::Table(table) = *roots.get(usize::from(slot))? else { return None };
        let address = table.checked_add(u64::from(word) * 4)?;
        if table == 0 || heap.handle(heap.index(address)?)? != address {
            return None;
        }
        crate::descriptor::view(address)
    };
    let srv = entry(0, if material { 160 } else { 688 }, ResourceType::Srv)?;
    match &srv {
        View::Shader(_, Some(d)) if d[1] == 1 => {}
        View::Placed(false, r, d) if r[0] == 1 && d[1] == 1 => {}
        _ => return None,
    }
    let (base, len) = buffer_range(&srv)?;
    let host = heap.host()?;
    if material {
        let View::Constant(cb, size) = entry(1, 56, ResourceType::Cbv)? else { return None };
        let offset = u32::from_le_bytes(read(cb, u64::from(size), 0x1c)?);
        let bytes = read::<16>(base, len, u64::from(offset))?;
        let indices: [u32; 4] = std::array::from_fn(|i| {
            u32::from_le_bytes(bytes[i * 4..i * 4 + 4].try_into().unwrap())
        });
        host.note_ped(&material_order(pixel, indices, crate::opt_in!("VICTORY_PED_M0_FIRST")));
        if pixel == "06d8cea6aafd5613" && crate::opt_in!("VICTORY_PED_CLOTH")
            && let Some(rows) = read::<128>(base, len, u64::from(offset) + 1936)
            && let Some(pairs) = cloth_pairs(&rows)
        {
            host.try_note_cloth(heap, pairs);
        }
    } else {
        let slot = used.iter().find(|u| u.root == RootType::Constants)?.slot;
        let Root::Constants(words) = roots.get(usize::from(slot))? else { return None };
        let at = u64::from(*words.get(1)?);
        if fields.is_empty() {
            if crate::opt_in!("VICTORY_PED_SURFACES") && at & 3 == 0
                && let Some(bytes) = read::<16>(base, len, at + 0x20)
                && let Some((slots, n)) = surface_slots(&bytes, &[0, 3])
            {
                host.note_ped(&slots[..n]);
            } else {
                host.note_ped(&[u32::from_le_bytes(read(base, len, at + 0x2c)?)]);
            }
        } else if at & 3 == 0 {
            let bytes = read::<32>(base, len, at)?;
            let (slots, n) = surface_slots(&bytes, fields)?;
            host.note_ped(&slots[..n]);
        }
    }
    Some(())
}

#[cfg(test)]
mod tests {
    use super::{cloth_pairs, material_order, read, surface_fields, surface_slots};

    #[test]
    fn ped_surface_only_reads_known_fields_in_each_record() {
        let mut record = [0u8; 32];
        for (i, bytes) in record.chunks_exact_mut(4).enumerate() {
            bytes.copy_from_slice(&(101 + i as u32).to_le_bytes());
        }
        for (pixel, slots, count) in [
            ("6695d7f5e3f6d351", [101, 108, 107, 0], 3),
            ("46395a33fdf2a3fa", [103, 106, 107, 105], 4),
            ("a402e650d0acbc92", [103, 106, 107, 105], 4),
            ("dcd05f8eed112e8f", [105, 107, 102, 101], 4),
            ("f58107b101e680fb", [105, 107, 102, 101], 4),
            ("818a9a0ec6a53abb", [103, 0, 0, 0], 1),
            ("94d281151ca58b4f", [103, 0, 0, 0], 1),
        ] {
            let fields = surface_fields(pixel);
            assert_eq!(surface_slots(&record, fields), Some((slots, count)));
            assert!(surface_slots(&record[..4 * fields.iter().max().unwrap() + 3], fields).is_none());
        }
        for other in ["", "6695d7f5e3f6d350", "06d8cea6aafd5613", "398971d1222d8f95"] {
            assert!(surface_slots(&record, surface_fields(other)).is_none());
        }
    }

    #[test]
    fn ped_surface_ignores_sentinels_and_duplicate_indices() {
        let record = [0u32, u32::MAX, 231, 231].map(u32::to_le_bytes).concat();
        assert_eq!(surface_slots(&record, &[0, 1, 2, 3]), Some(([231, 0, 0, 0], 1)));
        assert!(surface_slots(&record, &[0, 1]).is_none());
        assert!(surface_slots(&record, &[3, usize::MAX]).is_none());
        assert!(surface_slots(&record[..15], &[0, 3]).is_none());
    }

    #[test]
    fn only_the_shirt_material_moves_its_first_hint_to_the_front() {
        let original = [11, 22, 33, 44];
        let shirt = "06d8cea6aafd5613";
        assert_eq!(material_order(shirt, original, false), original);
        for other in ["1b76b94a7050f184", "ee8a444586dfe30d", "398971d1222d8f95"] {
            assert_eq!(material_order(other, original, true), original);
        }
        let mut order = material_order(shirt, original, true);
        order.reverse(); // TextureQueue::ped_front
        assert_eq!(order, [11, 44, 33, 22]);
        for ambiguous in [[0, 1, 2, 3], [1, 2, 1, 3]] {
            assert_eq!(material_order(shirt, ambiguous, true), ambiguous);
        }
    }

    #[test]
    fn cloth_uses_only_the_second_column_of_the_two_distinct_pairs() {
        let mut rows = [0; 128];
        for (i, row) in rows.chunks_exact_mut(16).enumerate() {
            row[0] = if i == 7 { 50 } else { 20 };
            row[4] = if i == 7 { 55 } else { 22 };
            row[8] = 11;
        }
        assert_eq!(cloth_pairs(&rows), Some([[50, 55], [20, 22]]));
        for (byte, value) in [(16, 3), (100, 23), (112, 20), (116, 0), (120, 10), (124, 1)] {
            let mut bad = rows;
            bad[byte] = value;
            assert_eq!(cloth_pairs(&bad), None);
        }
        assert_eq!(cloth_pairs(&[0; 128]), None);
        assert!(read::<128>(1, 1936 + 127, 1936).is_none());
    }

    #[test]
    fn ped_reads_reject_short_records_and_wrapped_addresses() {
        assert!(read::<4>(0, 32, 28).is_none());
        assert!(read::<4>(1, 31, 28).is_none());
        assert!(read::<16>(1, 0xa50f, 0xa500).is_none());
        assert!(read::<4>(1, 47, 0x2c).is_none());
        assert!(read::<4>(u64::MAX - 1, 32, 0).is_none());
        assert!(read::<16>(1, u64::MAX, u64::MAX - 4).is_none());
    }
}
