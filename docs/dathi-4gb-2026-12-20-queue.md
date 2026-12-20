# Dathi K · What kept the direct queue waiting?

20 December 2026 · [G source](https://github.com/Dathinel/victory-4gb/tree/e5521af7413e53693d7f1a71e8682d3efa19e946) · [K source](https://github.com/Dathinel/victory-4gb/tree/d3e94e3fbc9a9dcda1f96a6fddbfcbd9a52ba5f4) · [630 windows](dathi-4gb-2026-12-20-queue.json) · [Offline panel and full tables](https://github.com/Dathinel/victory-4gb/releases/download/4gb-2026-12-20-queue-preview/VIctory-4GB-Dathi-20dic-Cola.zip)

A copied memory page can disappear before anything needs its own Windows view. With `VICTORY_SOFT_VIEWS=copies` the runtime tracks that copy and can read from its source page. It materializes a native view on demand. Original pages retain native views. On the moving route 119,825 deferred views were retired without creating the Windows mapping. This reduced long stalls during movement. Stationary performance barely changed.

## Measuring stalls

The earlier 47.73 ms figure describes the 141 of 240 moving intervals with a frame longer than 250 ms. The other 99 averaged 8.14 ms. The new probe checks the direct fence, event and wait result and verifies the latest signal before counting time until the next signal. Other queues can be busy during this gap. Observation and signal latency affect the endpoints. Overlaps with mapping or I/O are subsets of the gap and cannot be added to it.

| G in execution order | Setting | Moving FPS | Direct gap, ms/frame | Intervals with a frame over 250 ms |
| --- | --- | ---: | ---: | ---: |
| d20qg1 | Native | 10.00 | 33.26 | 23/30 |
| d20qg2 | Copies | 13.41 | 7.98 | 7/30 |
| d20qh1 | Copies | 13.93 | 5.14 | 0/30 |
| d20qh2 | Native | 10.01 | 33.81 | 19/30 |

Across the two pairs, moving FPS rose from **10.01 to 13.67**. Mean frame time fell from 99.93 to 73.15 ms. The direct gap fell from 33.54 to 6.53 ms. The part with a sleeping consumer waiting for input fell from 26.03 to 1.98 ms, including a fall from 21.21 to 0.57 ms during mapping. Mean GPU use rose from 68.3% to 92.0%, power from 40.0 to 47.4 W and temperature from 70 to 76 °C. VRAM stayed near 3,430 MiB. Available system memory fell from 1,805 to 1,582 MiB. Long sessions still need testing.

Excluding intervals with a frame over 250 ms gives 13.93 and 13.96 FPS for two differently sized subsets. Across the full route, frames within 50 ms fell from 5.42% to 1.62%. Stationary boat FPS went from 15.98 to 15.97. The faster moving average mainly reflects fewer severe stalls. The +36.6% applies only to G with this switch and workload.

## Texture recovery and remaining defects

K adds an optional repair when a deferred read completes a mip but the digest stays the same. In one pair with copies enabled throughout, activating `VICTORY_STREAM_REPAIR=1` changed movement from 13.28 to 13.47 FPS and the boat from 15.84 to 15.59 FPS. Moving intervals with a frame over 250 ms fell from 5/30 to 3/30. More pairs are needed before drawing a speed conclusion.

Four separate visual runs provided 21 paired views. Two runs showed white water. Bright foliage, missing facial hair and black arms occurred in this series. Recovery helped the arms in one comparison. Water can still be wrong. Matching graphics settings alone cannot establish equivalent output. Both changes remain opt-in.

## Reproduce the comparisons

1. Use Windows x64 with a supported Direct3D 12 adapter and your own game files. Follow the [build instructions](../README.md#build-and-run-the-4-gb-version). For the first comparison check out `e5521af7413e53693d7f1a71e8682d3efa19e946` before building. For the second use `d3e94e3fbc9a9dcda1f96a6fddbfcbd9a52ba5f4` or the queue preview tag. Performance binaries used Rust 1.100.0 with `-C target-cpu=x86-64-v3` and locked dependencies. The repository pins 1.98.1 for checks.
2. Use a fresh PowerShell session with a separate save copy, the same warmed cache state, the same route and no competing GPU jobs. Keep the Dathi preset. The Ryzen 7 7435HS and RTX 3050 Laptop 4 GB used 1280 × 720 output, 640 × 360 internal, a 600 MiB texture budget, 640 MiB of card buffers, 16 readers and eight mapping threads. See `Perfil.csv` in the download for the recorded settings.
3. Replace the example path. The following commands only print settings. Remove `-Show` from one selected command to launch. On G use the first two in A, B, B, A order. On K use the last two. Start each run from the same conditions.

```powershell
$game = 'D:\Games\MyDump\game_scarlett_master.exe'
$control = @(
  'VICTORY_CARD_HASH_BATCH=2', 'VICTORY_REFRESH_PLAN=1',
  'VICTORY_SPARSE_PENDING=1', 'VICTORY_TEXTURE_AT_CACHE=1',
  'VICTORY_HEAP_SKIP_TAIL=1', 'VICTORY_PED_PRIORITY=1',
  'VICTORY_PED_RESERVE_MB=0', 'VICTORY_PED_M0_FIRST=1',
  'VICTORY_PED_SURFACES=1', 'VICTORY_PARTIAL_RECHECK_RESET=1',
  'VICTORY_QUEUE_PROBE=1'
)
$copies = $control + 'VICTORY_SOFT_VIEWS=copies'
.\scripts\play-4gb.ps1 -Exe $game -Quality dathi -More $control -Show
.\scripts\play-4gb.ps1 -Exe $game -Quality dathi -More $copies -Show
.\scripts\play-4gb.ps1 -Exe $game -Quality dathi -More ($copies + 'VICTORY_STREAM_REPAIR=1') -Show
```

4. Start measuring after load. Use 30 intervals of motion and 15 on the stationary boat. For each segment divide total frames by total elapsed seconds. Weight gap means by frames. Keep diagnostics and image captures separate. Across 14 performance runs including reader, mapping and reuse controls, 43,239 frames covered 630 intervals. The best interval averaged 17.29 FPS. None reached 20.
5. Extract the ZIP. Open `Panel.html` locally or run `python Verificar.py` from its directory for checksums and recalculated results. The Spanish report records the lab decision before this experimental publication. The comparison images stay private. ZIP SHA-256 is `b091adf6e68f7c1939a7723472cfd92af77731191a9b3faf52604a4f5aa97564`.

## Next GPU work

One separate G run with `VICTORY_GPU_TIMING=batch` attributed 28.35 ms to indirect commands and 21.26 ms to dispatches out of 55.59 ms annotated per moving frame. On the boat the figures were 27.11 and 19.33 out of 50.67 ms. Timestamps delimit recorded work and can include preparation for adjacent commands. They cannot predict the gain from removing a pass. The next step is to measure argument preparation separately.

## Credits

The queue preview adapts [deferred views](https://github.com/MahanYTT/VIctory-MA/commit/f12996ca37026dee17ef0e22f59d26ba5ae2cd1f) and [page reads and tests](https://github.com/MahanYTT/VIctory-MA/commit/fb838e82514ec7ee68a90a3ed238455e107bf579) from MahanYTT's VIctory-MA (GPL-3.0). The queue measurements draw on [Vodka's completion tracking](https://github.com/skuza-oss/vodka/commit/7186ecb369250ce22b4d4b337dc7c33974c03a27). See [the integration commit](https://github.com/Dathinel/victory-4gb/commit/e5521af7413e53693d7f1a71e8682d3efa19e946) for the native pool, dependency handling and tests. Dathinel, Claude Code and Codex contributed to the 4 GB work. See [full upstream credits and license](../README.md#credits-and-license).
