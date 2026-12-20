# VIctory 4 GB

**20 December 2026** · RTX 3050 Laptop 4 GB · Windows x64 · Direct3D 12 · Rust · [Source releases](https://github.com/Dathinel/victory-4gb/releases) · [Credits](#credits-and-license)

VIctory runs an Xbox Series title on Windows using files you supply. This fork measures what fits on a 4 GB laptop GPU and publishes the code, settings and frame times behind each result. You need your own game files. This independent project has no affiliation with the developer or publisher.

> [!WARNING]
> **[Dathi K · 20 December 2026 (experimental, visual defects remain)](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-12-20-queue-preview)**. This source preview keeps deferred views and texture repair off by default. The moving route had fewer long stalls with deferred views. Water, foliage and characters can still render incorrectly. **0 of 630 intervals averaged 20 FPS.**

[Source](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20) · [Settings and measurements](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md) · [Download the offline panel, CSV and verifier](https://github.com/Dathinel/victory-4gb/releases/download/4gb-2026-12-20-queue-preview/VIctory-4GB-Dathi-20dic-Cola.zip)

**En español** · Con las vistas diferidas el recorrido pasó de **10,01 a 13,67 FPS** en dos pares con el mismo ejecutable G. Mejoraron los tirones. En la lancha el rendimiento quedó en unos 16 FPS. La revisión K añade una reparación opcional de texturas. Siguen los defectos en el agua, la vegetación y los personajes. El perfil gráfico se mantuvo igual.

## What improved on the RTX 3050 Laptop 4 GB

| Moving route | Native views | Deferred views |
| --- | ---: | ---: |
| FPS across two runs per setting, G | 10.01 | **13.67** |
| Direct queue gap per frame | 33.54 ms | **6.53 ms** |
| Intervals containing a frame over 250 ms | 42/60 | **7/60** |
| Frames within the 50 ms target | 5.42% | 1.62% |

The **36.6%** gain compares two settings in the same G executable in reverse-order pairs. The earlier public release was measured separately. On the stationary boat G averaged 15.98 and 15.97 FPS. In one additional pair on K, adding repair to deferred views changed the route from 13.28 to 13.47 FPS and the boat from 15.84 to 15.59 FPS. That pair is inconclusive.

## Earlier nine-option preview · 20 December

[Earlier preview](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-12-20-preview) (experimental, 24.4% slower on the route with all nine options enabled). This separate comparison used six runs and 270 intervals.

| Test | Configuration | Route | Stationary boat |
| --- | --- | ---: | ---: |
| Two runs each, reversed order | RC01 B control | **12.44 FPS** | **16.28 FPS** |
| Same comparison | Preview with all nine options | 9.41 FPS | 15.99 FPS |
| One run each, same preview executable | All nine options off | **11.55 FPS** | 16.31 FPS |
| Same executable | Only `VICTORY_STREAM_REPAIR=1` | 11.11 FPS | **16.38 FPS** |

Each figure uses total frames divided by elapsed seconds. Six performance runs used the same Dathi settings, 1280 × 720 output and 640 × 360 internal resolution. Four separate diagnostic runs were reserved for visual checks. The fastest interval averaged 17.07 FPS. The boat and the moving route have different workloads.

[Method, settings and visual findings](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-preview/docs/dathi-4gb-2026-12-20.md) · [All 270 intervals in JSON](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-preview/docs/dathi-4gb-2026-12-20.json) · [Monitor guide](https://github.com/Dathinel/victory-4gb/blob/codex/fps20-4gb/tools/monitor/README.md)

## Pick the right branch

You are reading **`main`**. Use [Running main](#running-main) for this branch. The v17 commands below target `codex/fps20-4gb`. See [the queue preview instructions](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md#reproduce-the-comparisons) for the tested builds and options.

| Branch | Purpose |
| --- | --- |
| [`codex/dathi-4gb-queue20`](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-queue20) | Dathi K preview. Confirmed queue gaps, optional deferred views, texture completion and [630 measured intervals](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md). |
| [`codex/dathi-4gb-dec20`](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-dec20) | Experimental RC01 and 20 December GPU changes, synthetic tests and measured results. |
| [`codex/fps20-4gb`](https://github.com/Dathinel/victory-4gb/tree/codex/fps20-4gb) | Dathi launcher profile, water and decal fixes, window title, performance monitor and timing experiments. The name refers to the performance target. |
| [`codex/watch-ranges-4gb`](https://github.com/Dathinel/victory-4gb/tree/codex/watch-ranges-4gb) | Measured 4 GB build used in the December comparison below. |
| [`coolfox-4gb`](https://github.com/Dathinel/victory-4gb/tree/coolfox-4gb) | Launcher and renderer baseline. Includes the 4 December memory changes. |
| [`main`](https://github.com/Dathinel/victory-4gb/tree/main) | Separate fxceless-based line. For its build commands see [the main branch section](#running-main). |

The [30 November release](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-11-30) predates the December changes. Build the desired branch from source. The Rust package and executable are still named `victory` and `victory.exe` so existing scripts continue to work.

## Build and run Dathi on codex/fps20-4gb

Use Windows 11 x64, a CPU with AVX2, Visual Studio C++ build tools, a Windows SDK and Rust via rustup. The repository pins Rust 1.98.1. Local verification here used the installed Rust 1.100.0 toolchain and the locked dependencies. The optional x86-64-v3 setting below matches the test CPU. Omit the RUSTFLAGS line for a generic build. The GPU needs Direct3D 12, Shader Model 6.6 and mesh shaders.

```powershell
git clone --branch codex/fps20-4gb https://github.com/Dathinel/victory-4gb.git
cd victory-4gb
$env:RUSTFLAGS = '-C target-cpu=x86-64-v3'  # used on the Ryzen test machine
cargo build --release --locked -p victory
```

Choose **dathi** in `Launch-4GB.cmd` or pass the preset to PowerShell below. Replace the example path with your own. The first command previews the options. The second starts the game. The existing medium preset remains the default.

```powershell
$Game = 'D:\Games\MyDump\game_scarlett_master.exe'
.\scripts\play-4gb.ps1 -Exe $Game -Quality dathi -Show
.\scripts\play-4gb.ps1 -Exe $Game -Quality dathi
```

Dathi uses 1280 × 720 output, 640 × 360 internal rendering, texture scale 0.25 per dimension and medium draw distance. It keeps water transmission lighting, starts card buffers at 1 MiB, limits them to 640 MiB in total and sets the fixed texture admission budget to 600 MiB. Updating live textures can temporarily push usage above that budget. The separate low preset reduces draw distance and effects.

First runs may be slow while shaders and pipelines compile. The launcher normally removes the early pipeline list before launch to avoid sky and lighting artifacts. `-KeepEarly` preserves that list. To reproduce the measurements, keep the shader cache warm, use a separate save copy, and avoid concurrent GPU workloads.

## Live measurements on codex/fps20-4gb

The title bar shows **VIctory 4 GB** and **Dathi Build v17**. It shows FPS, frame time, submission preparation, GPU wait, readback and draws once per second. The [companion dashboard](https://github.com/Dathinel/victory-4gb/tree/codex/fps20-4gb/tools/monitor) is a separate local page so it does not draw over the game. It can compare two logs, highlight slow intervals, pin a reference, and export a PNG summary or CSV. Monitor v19 compares Dathi v17 with v14 and keeps a separate v17 route view. Earlier v8, v9 and v13 measurements remain in the preset menu. The chart reports a P90 of interval averages. Where individual frame durations are available, a separate strip shows coverage at 50 ms and the P90 and maximum for the selected interval. Choose a matching scene and graphics profile. A dash means the counter was unavailable.

For ordinary play, the Dathi release build reports one-second pulses and summary timings including local memory and frame pacing. Use two PowerShell 7 windows to see the separate monitor. The optional diagnostics build below adds counters for developers. Set `$Game` as above in the first window and start the reader in the second once the log exists.

```powershell
cargo build --release --locked -p victory --features diagnostics
$env:VICTORY_LOG = 'info'
.\scripts\play-4gb.ps1 -Exe $Game -Quality dathi 2> .\victory-session.log
```

```powershell
.\tools\monitor\Watch-VIctory.ps1 -Log .\victory-session.log
```

Use a fresh log filename for each run. If your shell wraps stderr lines, redirect the PowerShell process from a parent shell or capture native stderr directly. The dashboard reads the game log and optionally samples GPU 0 with `nvidia-smi` every two seconds. Use `-NoGpu` to skip hardware sampling. Press Ctrl+C to stop the reader. The dashboard does not change clocks or launch a server. Diagnostic builds add overhead. Rebuild without `--features diagnostics` for normal play.

## Results on 14 December

### Dathi Build v17 · release on the RTX 3050 Laptop

Measured [07b3fb6](https://github.com/Dathinel/victory-4gb/commit/07b3fb6f045c0974d809839366454b9e8db6b922) on 14 December 2026. Series S, medium graphics, the Dathi preset above, a copied save and a previously used cache. The regular release executable ran without frame capture or GPU command profiling. The local reader sampled hardware in parallel. The first interval starts after the underwater lighting program has bound and the initial pipeline queue reports zero pending. Startup time is outside both windows.

| Window | Frames | Seconds | FPS | Interval range | Intervals above 14 FPS | Frames ≤50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Route, first 30 intervals | 1,743 | 159.62 | 10.92 | 5.95–16.13 | 4/30 | 109/1,743 |
| Stationary boat, next 49 | 4,042 | 252.24 | 16.02 | 14.84–16.77 | 49/49 | 86/4,042 |

The boat took 62.4 ms per frame on average. Preparation averaged 49.4 ms, readback 12.3 ms and queue occupancy 95.6%. Several tasks overlap. The averages include pauses. The examples in [Monitor v19](https://github.com/Dathinel/victory-4gb/blob/codex/fps20-4gb/tools/monitor/README.md) let you inspect the actual intervals. The comparison to the earlier v14 run changes multiple factors, so it cannot establish the effect of one switch.

With captures and diagnostics enabled, the same preset produced 1,908 frames in 157.51 s (12.11 FPS) on the route and 774 in 51.78 s (14.95 FPS) over the next ten intervals. In this run the three water programs showed much less visible tiling after loading than in the earlier capture series. The opening water can still look pale, clothing can resolve late and some character shading is intermittent. The captured run and the longer release run used different cache states.

**Checks** · 441 GPU package tests passed and 39 were ignored. The selected profile suite passed 64 checks on WARP and 64 on the RTX. The selected shader suite passed nine checks in each configuration. The launcher options, regular release executable, diagnostic build, monitor reader and saved views were checked separately. Experimental indirect command packing remains outside this release.

### Monitor v16 · 4 GB memory and frame pacing

The examples below are from two development builds with medium graphics, 1280 × 720 output and 640 × 360 internal rendering. The renderer changes are still under evaluation. The monitor includes the measured summaries and synchronized NVIDIA samples for v14. GPU memory assigned to the process and total device memory have separate labels. With older logs, some of the newer counters will remain empty.

| Run | Scene | Frames | Seconds | FPS | Frames within 50 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| v13 with profiling and A/B changes | Route | 1,789 | 158.28 | 11.30 | 71 |
| v13 with profiling and A/B changes | Stationary boat | 3,951 | 253.54 | 15.58 | 19 |
| v14 release without captures | Route | 1,715 | 159.54 | 10.75 | 68 |
| v14 release without captures | Stationary boat | 3,897 | 252.96 | 15.41 | 36 |

The route uses the first 30 intervals. The boat uses the next 49. On v14 the boat averaged 50.9 ms of submission preparation, including 15.7 ms of copies and 4.3 ms of texture work. The queue was busy for 91.8% of the measured time. All 49 intervals exceeded 14 FPS. None reached 20. The two runs differ in instrumentation and settings. Use matched A/B tests to isolate individual changes.

The checks for Monitor v16 included 27 Node tests, PowerShell sensor failure and recovery, offline HTML, PNG export and seven viewport widths from 320 to 1440 pixels.

### Earlier route measurements

**Machine** · RTX 3050 Laptop GPU with 4 GB VRAM, Ryzen 7 7435HS, 24 GB system memory, Windows 11 Pro. Series S, medium, 1280 × 720 output. The December benchmark used Rust 1.100.0, x86-64-v3 and release builds with diagnostics. No frame generation.

| Build and setting | Presented frames | Seconds | Average FPS | Lowest interval | Intervals above 14 FPS |
| --- | ---: | ---: | ---: | ---: | ---: |
| [c4a0f0b](https://github.com/Dathinel/victory-4gb/commit/c4a0f0b1e337c5395af7cb91610e996f4651779e), baseline | 1,605 | 161.65 | 9.93 | 3.07 | 2/30 |
| Same build, GPU fills on | 1,868 | 156.91 | 11.91 | 6.93 | 4/30 |
| [aa03d6a](https://github.com/Dathinel/victory-4gb/commit/aa03d6a6988adaa62828782ed6ba80501ea79fe4), GPU fills on | 1,906 | 157.38 | **12.11** | 5.74 | 8/30 |
| Same build plus texture queue hints | 1,856 | 159.04 | 11.67 | 4.77 | 8/30 |

These runs start at the first report with no pending pipelines after the underwater light shader first binds. Each covers 30 successive reports, roughly five seconds each. FPS equals total presented frames divided by elapsed wall time, including stalls. One pass per setting and changing cache contents limit what can be inferred from the difference between 11.91 and 12.11. A separate local experiment combining texture and decode changes averaged 10.27 FPS and was excluded from the build.

**Stationary boat, next 14 intervals only.** With GPU fills enabled, the new build reached 15.46 FPS over 72.11 s without queue hints and 15.84 FPS over 72.73 s with them. The lowest interval was 14.46 and 14.93 FPS respectively. The combined 44-interval averages were **13.16** and **12.98 FPS**. The higher stationary number does not represent boat travel. The [November measurements](https://github.com/Dathinel/victory-4gb/blob/ed8e707bc8a2deb79486764cab27d293d8fa8967/README.md) used a different setup.

### Dathi Build v9 · live telemetry and A/B results

[2a69da3](https://github.com/Dathinel/victory-4gb/commit/2a69da3bd04e4e352af1a4db9c1e51c753b42127) adds the window readout and the [local dashboard](https://github.com/Dathinel/victory-4gb/tree/codex/fps20-4gb/tools/monitor). The dashboard version identifies the tool. Record the game build separately when comparing captures.

| Window, same medium settings | Frames | Seconds | Average FPS | Lowest interval | Intervals above 14 FPS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Route, first 30 reports | 1,813 | 157.88 | 11.48 | 6.06 | 6/30 |
| Stationary boat, next 30 | 2,357 | 155.20 | 15.19 | 13.78 | 29/30 |
| Both windows | 4,170 | 313.08 | 13.32 | 6.06 | 35/60 |

This run alternated four configurations, using `VICTORY_AB=6,VICTORY_RELAY_EACH,VICTORY_HEAP_SYNC_ON_WAIT`. The stationary stretch is longer than in v8. Compare the first 30 reports separately. **No interval reached 20 FPS.** The slowest route interval had 49% queue occupancy and 62.5 ms per frame with no VIctory work queued. Queue occupancy and total GPU utilization are different counters.

The first switch lets the CPU observe the first ready signal before processing later readbacks. The second can wake the descriptor worker during a read wait. Both default to off. Across six complete stationary cycles, excluding the first second of each phase, the control averaged approximately 15.21 FPS, the first switch 15.23, the second 15.17, and both 15.37. These estimates weight the rounded phase times by frame count. Both switches together beat the control in only three of six cycles. There is no demonstrated sustained speedup.

A separate command timing pass on `aa03d6a` with `VICTORY_GPU_TIMING=batch` and `VICTORY_TIMER_LOG=1` measured 51.03 ms per frame across GPU commands in ten stationary reports. Indirect commands took 27.16 ms and dispatch took 19.01 ms. The instrumentation itself slows the run. These timings describe where GPU work goes, and cannot predict a frame rate if a pass is changed.

**Verification** · 423 GPU crate tests passed, plus one separately selected GPU test. The v9 monitor passed 12 Node tests. The Windows title, NVIDIA reader, offline HTML and PNG export were checked locally. Neither the diagnostic build nor the dashboard is required for the regular title bar.

## Changes and limitations

- **20 Dec** · [Queue preview](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-12-20-queue-preview) adds per-phase measurements, on-demand mapping of page copies and an optional mip completion fix. The [report](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-queue-preview/docs/dathi-4gb-2026-12-20-queue.md) covers both the gains and the remaining visual defects.
- **20 Dec** · [Experimental source](https://github.com/Dathinel/victory-4gb/tree/codex/dathi-4gb-dec20) adds RC01 B controls, opt-in indirect command and texture changes, and tests for both WARP and a physical Direct3D 12 adapter. The [test report](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-preview/docs/dathi-4gb-2026-12-20.md) includes the regression and remaining visual defects.
- **14 Dec** · Added the Dathi profile with async submission, shared ambient gathering, packed illumination copies, bounded texture cleanup, guarded water initialization and a matching decal relocation scan. Monitor v19 shows measured memory overruns, optional command grouping counters and a separate route example.
- **14 Dec** · Updated the local dashboard with frame pacing, indirect and compute counts, texture pressure, GPU queue timing and synchronized NVIDIA readings. The PNG report includes the selected scene and a 50 ms coverage strip.
- **14 Dec** · Added a local performance monitor and separated intentionally excluded pipelines from those still being compiled. The title and monitor changes live in `codex/fps20-4gb`.
- **14 Dec** · [aa03d6a](https://github.com/Dathinel/victory-4gb/commit/aa03d6a6988adaa62828782ed6ba80501ea79fe4) reuses page coverage, tracks pending texture readbacks and adds `VICTORY_TABLED_BITS=1` to bypass the queue lock on known-empty slots. It remains off by default.
- **14 Dec** · [c4a0f0b](https://github.com/Dathinel/victory-4gb/commit/c4a0f0b1e337c5395af7cb91610e996f4651779e) merges overlapping readbacks in place and indexes larger batches.
- **4 Dec** · [Launcher tuning](https://github.com/Dathinel/victory-4gb/pull/66) enabled the page guard work and reserved 1 GiB for render targets.
- **November** · [Water lighting](https://github.com/Dathinel/victory-4gb/pull/39) and [ray tracing work selection](https://github.com/Dathinel/victory-4gb/pull/37) established the visual baseline.

Faces can still render black, some materials arrive late, and interior lighting is incomplete. The 4 GB profile omits rays that cannot be resolved on this path. Dathi v17 translates the previously failing decal relocation program on the tested Wave32 path. This does not establish complete compatibility with every title shader. Loading and scene changes can cause long stalls. Some distant shoreline reflections have rectangular edges. Character clothing and tattoos can also show the wrong material during a scene change.

## Running main

In a checkout of `main`, use its own launcher. Its `-Scale` argument and its diagnostics build differ from the 4 GB launcher.

```powershell
cargo build --locked --profile diag -p victory --features diagnostics
.\scripts\play-4gb.ps1 -Exe 'D:\Games\MyDump\game_scarlett_master.exe' -Build diag -Scale 0.5
```

## Contributing

Report your commit, GPU and VRAM, driver, output size, scaling, cache state, scene, timing window and visible regressions. Compare matched routes and disclose dropped work. Keep the original authors and source links when porting changes. Share text and numerical results only. Keep game files, captures, dumps, private logs and keys out of issues and commits.

## Credits and license

The queue preview adapts [deferred views](https://github.com/MahanYTT/VIctory-MA/commit/f12996ca37026dee17ef0e22f59d26ba5ae2cd1f) and [page reads and tests](https://github.com/MahanYTT/VIctory-MA/commit/fb838e82514ec7ee68a90a3ed238455e107bf579) from MahanYTT's VIctory-MA (GPL-3.0). The queue measurements draw on [Vodka's completion tracking](https://github.com/skuza-oss/vodka/commit/7186ecb369250ce22b4d4b337dc7c33974c03a27).

The [20 December report](https://github.com/Dathinel/victory-4gb/blob/4gb-2026-12-20-preview/docs/dathi-4gb-2026-12-20.md#credits) credits the VIctory, Vodka and VIctory-MA work behind this experiment. Dathinel coordinated testing and development with assistance from Claude Code and Codex.

[Marvisak and the VIctory contributors](https://github.com/Marvisak/VIctory) built the loader, runtime, Direct3D 12 backend and shader recompiler. The two development lines retain separate histories.

- `main` builds on [fxceless/victory-fork](https://github.com/fxceless/victory-fork) (hyphennn), whose [README](https://github.com/Dathinel/victory-4gb/blob/ed8e707bc8a2deb79486764cab27d293d8fa8967/README.fxceless.md) is archived here. Contributors include Kyle Soderlund (#1081, #798), sedzz (#1002, #592, #156, including a commit by ryotdev), Massive-Adrian (#799), Garu667 (#1261) and LeonardoS11 (#1260). UwUCammie's skin-bake texture uploads (#1264) also reached `coolfox-4gb`.
- codec-d/CGBJ built `cool_fox` and its GPU residency system. `coolfox-4gb` includes [DoubleGhosty's continuation](https://github.com/DoubleGhosty/cool_fox) and miaohaixiang1-netizen's NaN and mip controls. [AvatarManz](https://github.com/avatarmanz/VIctory-7900XTX) contributed threaded recording, renderer ports and scaling, with resolution patches from [ZigZagBoi1](https://github.com/ZigZagBoi1/ScarlettPort). [trustno1-coder](https://github.com/trustno1-coder/VIctory-NVIDIA) identified the ray-tracing passes behind the haze.
- [DexNom](https://github.com/DexNom/VIctory) worked on shaders, ray tracing and sparse textures. [Belobug](https://github.com/Belobug/VIctory-Belobug-AMD) contributed lighting and blending fixes, with pipeline work including romainhedouin. [myokex](https://github.com/myokex/victory-amd), Spexivus, joroyt and tightfall improved page guards. Joshua Odom corrected kernel reads. Geckomacabre and cxy0072019-sketch contributed texture readback. HLVM04, atmacafuat and tippythetaidum provided measurements and corrections. Thanks also to [FQY55kai](https://github.com/FQY55kai/ZJOU-VICTORY).

[Dathinel](https://github.com/Dathinel) integrated and tested the 4 GB profiles with [Claude Code](https://claude.com/claude-code) and [Codex](https://openai.com/codex/). On `codex/watch-ranges-4gb`, [`c4a0f0b`](https://github.com/Dathinel/victory-4gb/commit/c4a0f0b1e337c5395af7cb91610e996f4651779e) merges readback ranges. [`aa03d6a`](https://github.com/Dathinel/victory-4gb/commit/aa03d6a6988adaa62828782ed6ba80501ea79fe4) adapts page lookup ideas from Larp's [eyyun](https://github.com/larpcity/larp/commit/56e8ad001364c9a73f36d90db61b56c558f78ed6) and [talfour](https://github.com/larpcity/larp/commit/7d96eac33d2390e20879d9e961f6e989e25ab0ab) and the optional texture queue check from [ImTaneax](https://github.com/ImTaneax/VIctory-RTX3050-4gb/commit/de30f88687931d1d4b3c9e72d96b26e5312b513e).

The v9 relay option draws on Claude Code’s local m-relay experiment. Codex implemented and tested the instrumentation, opt-in scheduling changes and dashboard for Dathinel.

The v17 decal relocation uses Larp’s [two-pass scan](https://github.com/larpcity/larp/blob/4ec3d53cbb2ec47d6d3f2355ddca75974d89bc05/crates/larp-shader/src/emit/by_hash/defrag_scan.rs). The water changes draw on [gamingwithhomie’s Darner port](https://github.com/larpcity/larp/commit/9a42871533c9a9e5968b8291e183c830f7e07cd5), [vanya890’s idle-lane checks](https://github.com/larpcity/larp/commit/5abfcb0cc0d32b9e10d3b7e0a999194d9fdddccd) and [crbns / victory-tapin](https://github.com/crbns/victory-tapin/commit/56871bcddfb6d8daba96de297109066f18c75312). Claude Code’s earlier local buffer tests guided the 1 MiB threshold. Dathinel and Codex integrated the 4 GB profile, validation and telemetry.

The code uses [GPL-3.0-or-later](LICENSE). The [asset policy](https://github.com/Dathinel/victory-4gb/blob/aa03d6a6988adaa62828782ed6ba80501ea79fe4/docs/asset-policy.md) excludes `crates/victory-formats/src/bcpack-tables.bin` from that license. Upstream consulted [ivall's XCL](https://github.com/ivall/xcl) (GPL-2.0-only) for behavior only. No XCL code is included.

Original READMEs with full credits and upstream links are preserved at [`main` · `ed8e707`](https://github.com/Dathinel/victory-4gb/blob/ed8e707bc8a2deb79486764cab27d293d8fa8967/README.md) and [`coolfox-4gb` · `fcf6ab3`](https://github.com/Dathinel/victory-4gb/blob/fcf6ab3074e84152277c7d8b1b8f6be21b0ba47a/README.md).
