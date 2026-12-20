# Dathi · Where indirect commands spend GPU time

20 December 2026 · [Dathi K source preview](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-12-20-queue-preview) · [Exact interval and shader counts](dathi-4gb-2026-12-20-indirect.json)

**Experimental work after the K tag.** These timing runs use diagnostic builds, separate from the [14 performance runs](dathi-4gb-2026-12-20-queue.md). All gameplay tests kept the Dathi graphics profile. The optional shader changes were checked offline and in [four separate gameplay runs](#gameplay-with-the-mesh-correction-enabled). Matched visual comparisons are still pending.

## GPU attribution

The RTX 3050 Laptop 4 GB recorded 3,143 frames in 45 intervals in [revision N](https://github.com/Dathinel/victory-4gb/commit/204eccce27b32883c4e26e106e5c6f6e004e39ca). Times are milliseconds per frame, weighted by frames. The moving route covers 30 intervals and the stationary boat covers the next 15.

| Annotated work | Moving | Boat |
| --- | ---: | ---: |
| **All annotated work** | 58.13 | 53.19 |
| Argument preparation with its barriers | 1.43 | 1.37 |
| Direct dispatch | 21.84 | 19.79 |
| Indirect, compute pipeline | 12.60 | 13.61 |
| Indirect, graphics pipeline | 16.12 | 13.92 |
| Indirect, unclassified pipeline | 0.00 | 0.00 |
| Other annotated spans | 6.13 | 4.50 |

Direct and indirect compute together accounted for **34.44 ms per moving frame (59.25%)** and **33.40 ms per boat frame (62.79%)**. These figures exclude argument preparation. On the boat, compute program `87df99711607dd60` appeared in the top 40 in all 15 intervals at about 2.62 ms per frame. On the route, direct compute program `22f4971293b8fdcc` appeared in all 30 at about 1.31 ms. The next comparison should isolate the cost of these programs with matching graphics settings and images.

Preparation accounted for **2.46%** of annotated time in motion, across 183.03 preparation passes per frame. On the boat this was 2.58% over 171.09 passes. There were 418.10 indirect compute and 2519.80 indirect graphics commands per moving frame. The recorder kept all barriers, the scratch budget and the original passes. Other spans include drawing, copying, resource work and the interval between the end of a clamp and the next recorded command.

[The first instrumented run](https://github.com/Dathinel/victory-4gb/commit/d0533c23e2f2879b0dcce6915d701d2566d8d5a3) covered 3,093 frames. Its preparation estimate was 1.37 ms moving and 1.34 ms on the boat, using the older method that dropped fractional microseconds on every sample. N aggregates rounded nanoseconds and takes the timing lock once per completed command list. Separate labels bracket successful batch, single and look-ahead clamps. The exact table includes all recorded indirect pipelines, including those outside the forty slowest log entries.

Times span consecutive D3D12 timestamps. They can include dependencies, unrelated setup and the cost of the timestamps. Time before the first mark and uninstrumented lists are outside this table. The average reported counts per frame were 0.00 overwritten, 0.00 beyond capacity and 0.00 unavailable. The findings do not establish an FPS gain.

## Integer masks in the shader translator

A second AND is redundant when its mask preserves every bit that can be set after an earlier constant AND or a logical shift of known width. For example, `(x & 15) & 31` is just `x & 15`. This pass returns the existing value. It leaves arithmetic right shifts, variable shifts and out-of-range shifts alone. It does not change floating-point instructions, sampling settings or synchronization rules. It is off by default. The dedicated switch also changes both shader cache keys when integer folding is enabled.

The 125 unique programs among the 40 most expensive keys of the first instrumented run were translated twice and validated with the DirectX validator. 24 outputs were byte-identical. 101 had fewer instructions and 0 had more. The aggregate static count changed from **765,991 to 764,243**. These counts describe entire modules. They do not describe the number of instructions executed per frame or how the NVIDIA driver schedules them.

| Program ID | Stage | Original | With mask folding |
| --- | --- | ---: | ---: |
| `22f4971293b8fdcc` | Cs | 6777 | 6771 |
| `34fb51b8a0312e82` | Cs | 3188 | 3172 |
| `776d835da5ffa646` | Cs | 7523 | 7522 |
| `87df99711607dd60` | Cs | 8828 | 8816 |

## All 2,287 local programs before the mesh correction

The [mask change](https://github.com/Dathinel/victory-4gb/commit/661a86ad2f77fadaefd2b42247182a0b7051b0e5) was also tested with an optimized translator, Rust 1.98.1 and the DirectX validator from Windows SDK 10.0.26100.0. The first row uses the same settings as the 125-program sample. The second adds the three Dathi shader flags listed below. Both rows use the same inputs, including those 125 programs. Each comparison changes only mask folding.

| Profile | Emitted | Validated | Fewer instructions | Identical bytes | More instructions | Static instructions, off → on |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Wave32 reference | 2,286 | 2,281 | 1,541 | 740 | 0 | 8,965,443 → 8,936,786 |
| Dathi shader flags | 2,287 | 2,282 | 1,541 | 741 | 0 | 9,005,910 → 8,977,253 |

Only programs that passed validation in both modes contribute to the instruction totals. Each profile saved 28,657 instructions, including 26,710 arithmetic instructions. The Dathi reduction was 0.32%. The modules with fewer instructions comprised 357 compute, 384 mesh, 657 pixel and 143 vertex programs. The recorded counts of buffer stores, shared memory stores, atomics and barriers stayed equal for each validated ID. These checks cannot establish pixel equivalence or elapsed time.

The two modes produced the same emission and validation status for every ID in each profile. The existing Dathi decal relocation pass (`VICTORY_DEFRAG_SCAN=1`) allowed `02384a60fda6f2d0` to translate on Wave32. Five mesh programs failed standalone validation under both profiles.

| Program IDs | DirectX validation issue |
| --- | --- |
| `0bd4d80ad23b106b` | TEXCOORD shares row 9 with a different interpolation mode. |
| `443890ea4e874255`, `f5267481806849cf` | COLOR shares row 4 with a different interpolation mode. |
| `60f9746372f4ad2d`, `8a621a22094767f3` | Combined vertex and primitive outputs exceed 32 KiB. |

The [driver observations](#what-the-driver-accepted) distinguish successful pipeline requests from these offline validation results. A link to a particular visual defect has yet to be demonstrated. See `offline_comparison` in the [numerical report](dathi-4gb-2026-12-20-indirect.json) for the settings and messages by ID. The translator suite passed 321 tests with 6 ignored. The GPU suite passed 491 tests in each tested configuration. Three targeted WARP timing tests passed separately.

## Repeat the checks

1. Follow the [Dathi settings](dathi-4gb-2026-12-20-queue.md#reproduce-the-comparisons) for deferred copies without texture repair. Use the N commit above to reproduce the second timing run. Build with `cargo build --locked --release -p victory --features diagnostics`. In a fresh session set `VICTORY_GPU_TIMING=batch` and `VICTORY_CLAMP_TIMING=1` on top of the same settings. Leave capture, recording, DRED markers and barrier experiments disabled. Look for `GPU totals for` in the log. Divide each sum of nanoseconds by the sum of its frame counts and by one million. The control and the measured diagnostic run used the same shader settings.
2. For the separate translator checks build `661a86a` with `cargo build --release --locked -p victory`. In a fresh PowerShell set `$env:VICTORY_SHADER_OPT = '63'`, `$env:VICTORY_HOST_WAVE = '32'`, `$env:VICTORY_HOST_MAX_WAVE = '32'`, `$env:VICTORY_WAVE_WIDE = 'last'` and `$env:VICTORY_VIEW_LIMIT = '999999'`. Supply your own shader containers. Use a distinct `VICTORY_EMIT_DUMP` directory and `VICTORY_SHADER_CENSUS` file each time. Run `victory.exe translate <directory> --jobs 3 --list --validate` first with `VICTORY_REDUNDANT_MASKS=0`, then with `VICTORY_REDUNDANT_MASKS=1`. Repeat both runs with `VICTORY_NAN_SCRUB=1`, `VICTORY_WATER_INIT=1` and `VICTORY_DEFRAG_SCAN=1`. Compare the IDs and validation status before counting differences. Count distinct emitted program IDs in the log. The dump folder also contains diagnostic copies for validator errors.
3. Run `cargo test -p victory-shader --lib -- --test-threads=1`. The tests include rejected masks, reversed operands and 400 generated programs with six input sets each. For the three D3D12 timing checks use a separate test process with `VICTORY_GPU_TIMING=batch`, `VICTORY_LATE_WAIT=2`, `VICTORY_CLAMP_TIMING=1` and `VICTORY_D3D12_WARP=1`, then run the following command.

```powershell
cargo test -p victory-gpu --lib --features diagnostics -- --ignored --test-threads=1 batch_timing_brackets_only_recorded_clamps batch_timing_records_two_lists_without_dred batch_timing_collects_deferred_lists
```

## Restoring constant interpolation in three mesh shaders

At [the mesh revision](https://github.com/Dathinel/victory-4gb/commit/4666263c77167c90eaaa317554d9a16d07ca1a4c), `VICTORY_MESH_FLAT_ROWS=1` applies only to per-vertex rows of a mesh program. The integer and floating-point components of three packed rows originally all used constant interpolation. The previous translator defaulted the float to linear. The new path requires a single matching PSV0 declaration for each element, including its physical location, type and constant mode. It does not change primitive outputs or remove any components. It is disabled by default and participates in both cache keys. The existing vertex parser here credited DexNom’s VIctory work in `5f4c3df4`.

Repeat the offline Dathi tests above with `VICTORY_MESH_FLAT_ROWS=1` and both mask settings. Each pass emitted all 2,287 programs. **2,285 passed validation**, up from 2,282. The three modules with mixed interpolation now match the constant mode at TEXCOORD row 9 column 3 and COLOR row 4 column 1. The other 2,284 modules were byte-identical against the corresponding old setting. The instruction census was unchanged for all 2,287. With both changes off, every output matched the older control byte for byte.

For the expanded set of 2,285 validated modules, redundant mask removal reduced 1,544 modules and left 741 identical. Counts went from 9,010,655 to 8,981,986 instructions. This includes three more validated modules than the previous table. Five focused shader tests and five shader cache tests passed, together with Clippy in default and all-feature configurations.

### What the driver accepted

In the initial 14 gameplay logs, four of the five IDs appeared in all 14 runs. `60f9746372f4ad2d` appeared in 11. The renderer reported 81 successful mesh pipeline lookups or creations for these IDs and no logged refusals. Revision N had six more successes, representing all five IDs. [The logging site](https://github.com/Dathinel/victory-4gb/blob/204eccce27b32883c4e26e106e5c6f6e004e39ca/crates/victory-gpu/src/pipeline/host.rs#L679-L688) records success after the pipeline request returns. This covers pipeline availability. It cannot prove that a particular draw was visible or that its pixels were correct.

The remaining two programs declare **128 × 66 × 4 = 33,792 bytes**, 1,024 above the 32 KiB limit, in both source metadata and translated output. In the observed pairings, pixel program `db07933e964ee6d6` reads neither TEXCOORD8 nor TEXCOORD21. Their removal would require checking the exact consumer and preserving linkage for other pairings. No outputs, vertices or primitives were dropped.

### Gameplay with the mesh correction enabled

Four runs, 13,395 frames and 180 intervals, separate from the K package. Use the [mesh revision](https://github.com/Dathinel/victory-4gb/commit/4666263c77167c90eaaa317554d9a16d07ca1a4c) and the standard release profile with Rust 1.98.1 without CPU-specific RUSTFLAGS. Start with the [copies settings](dathi-4gb-2026-12-20-queue.md#reproduce-the-comparisons). Add `VICTORY_MESH_FLAT_ROWS=1` throughout, with `VICTORY_REDUNDANT_MASKS` set to 0, 1, 1 and 0 in that order. Texture repair, timestamp diagnostics and capture remained off. The first two runs used separate copies of the same initial cache. The third used a copy of the second run's cache and the fourth a copy of the first. Each used a fresh copy of the save. See `mesh_gameplay` in the [data file](dathi-4gb-2026-12-20-indirect.json).

| Run | Cache | Masks | Start to reference | Created / loaded | Moving FPS | Boat FPS |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| d20mz1 | Common | off | 218.1 s | 50 / 1944 | 13.79 | 16.23 |
| d20mz2 | Common | on | 310.9 s | 1319 / 668 | 13.25 | 15.68 |
| d20my1 | Reused | on | 206.3 s | 32 / 1934 | 12.88 | 15.78 |
| d20my2 | Reused | off | 202.9 s | 62 / 1989 | 13.76 | 16.39 |

Both initial runs loaded a 203,362,942-byte pipeline library. The mask pass changes the code of many of those programs and existing pipeline entries need matching shader bytes. The last library report logged 50 creations with masks off and 1,319 with masks on. The first reference after the water program bound and pending pipelines fell to zero came 92.8 seconds later with masks on. Times start at process launch and exclude cache copying. They include loading and other work, so the difference cannot be isolated to pipeline creation. The second and third runs reported NVIDIA sampling timeouts. Frame counts and durations come from engine reports and were checked independently. Missing hardware samples were excluded.

| Run | Segment | FPS | ms/frame | Direct gap ms/frame | Intervals with a frame >250 ms | Frames ≤50 ms | Draws/frame |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| d20mz1 | Moving | 13.79 | 72.53 | 8.00 | 8 / 30 | 28 / 2172 (1.29%) | 3113 |
| d20mz1 | Boat | 16.23 | 61.63 | 2.33 | 0 / 15 | 3 / 1263 (0.24%) | 3458 |
| d20mz2 | Moving | 13.25 | 75.49 | 11.44 | 9 / 30 | 9 / 2081 (0.43%) | 3373 |
| d20mz2 | Boat | 15.68 | 63.79 | 3.69 | 0 / 15 | 2 / 1213 (0.16%) | 3443 |
| d20my1 | Moving | 12.88 | 77.61 | 11.54 | 8 / 30 | 16 / 2028 (0.79%) | 3207 |
| d20my1 | Boat | 15.78 | 63.39 | 3.61 | 0 / 15 | 1 / 1219 (0.08%) | 3463 |
| d20my2 | Moving | 13.76 | 72.70 | 6.37 | 5 / 30 | 66 / 2145 (3.08%) | 3275 |
| d20my2 | Boat | 16.39 | 61.03 | 1.56 | 0 / 15 | 14 / 1274 (1.10%) | 3484 |

Each run uses the same 30-interval moving and 15-interval boat protocol. These are time windows and the draw workload can vary. Enabling masks changed moving FPS by -3.9% with the common cache and -6.3% with reused caches. The equivalent boat deltas were -3.4% and -3.7%. 0 of 180 intervals averaged at least 20 FPS. All three repaired mesh pipelines were available in every run. Mesh repair remained enabled throughout, so its independent cost and the visual result still need a matched comparison. Keep mask folding disabled on this laptop. With reused caches, the direct-queue gap increased from 6.37 to 11.54 ms per moving frame. Starvation overlapping page mapping accounted for 0.93 and 0.94 ms respectively. The remaining difference needs CPU and submission timing. One pair per cache condition and varying draw counts limit causal attribution.

## Related work

[Vodka's synchronization fix](https://github.com/skuza-oss/vodka/commit/0ed001f0bdfb93e0cdbc9a6dab287d5165de327c) illustrates why argument producers must finish before the clamp reads them. [Tequila's integer simplifications](https://github.com/recompdev/tequila/commit/9880bf872dc9ce81b0e0d2c16bde69d7dc4f5c4f) informed the investigation of redundant masks. The local rule above uses the possible output bits of a single instruction. Dathinel and Codex integrated these measurements and tests in the 4 GB fork. See [project credits and license](../README.md#credits-and-license).
