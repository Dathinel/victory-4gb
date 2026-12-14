# VIctory 4 GB · Dathi Build v9 · Monitor v16

**14 December 2026** · RTX 3050 Laptop · Windows x64 · Direct3D 12 · Rust · [Source releases](https://github.com/Dathinel/victory-4gb/releases) · [Credits](#credits-and-license)

VIctory runs an Xbox Series title on Windows using files you supply. This fork measures what fits on a 4 GB laptop GPU and publishes the code, settings and frame times behind each result. You need your own game files. This independent project has no affiliation with the developer or publisher.

**The target is 20 sustained FPS at the same graphics settings.** The best fixed-setting December run on the test route averaged **12.11 FPS**. A separate 72-second stretch with the boat stationary reached **15.84 FPS**. The new [monitor example](tools/monitor/README.md) covers 253 seconds of the stationary view on a development build. It averaged **15.41 FPS**. Only **36 of 3,897 frames** met the 50 ms target.

**En español** · La meta es sostener 20 FPS sin reducir la calidad. Todavía hay tirones y fallos de iluminación en los rostros. [El panel local](https://github.com/Dathinel/victory-4gb/tree/codex/fps20-4gb/tools/monitor) permite seguir una partida y comparar sus tiempos con los de otra. El panel v16 incluye los tiempos y lecturas de la RTX 3050 de 4 GB para 49 intervalos con la lancha quieta.

## Pick the right branch

You are reading **`codex/fps20-4gb`**. This branch includes the live monitor and the updated window title. The game build and the companion dashboard have independent versions.

| Branch | Purpose |
| --- | --- |
| [`codex/fps20-4gb`](https://github.com/Dathinel/victory-4gb/tree/codex/fps20-4gb) | Window title, local telemetry, corrected pipeline diagnostics and opt-in timing experiments. The name refers to the performance target. |
| [`codex/watch-ranges-4gb`](https://github.com/Dathinel/victory-4gb/tree/codex/watch-ranges-4gb) | Measured 4 GB build used in the December comparison below. |
| [`coolfox-4gb`](https://github.com/Dathinel/victory-4gb/tree/coolfox-4gb) | Launcher and renderer baseline. Includes the 4 December memory changes. |
| [`main`](https://github.com/Dathinel/victory-4gb/tree/main) | Separate fxceless-based line. For its build commands see [the main branch section](#running-main). |

The [30 November release](https://github.com/Dathinel/victory-4gb/releases/tag/4gb-2026-11-30) predates the December changes. Build the desired branch from source. The Rust package and executable are still named `victory` and `victory.exe` so existing scripts continue to work.

## Build and run the 4 GB version

Use Windows 11 x64, a CPU with AVX2, Visual Studio C++ build tools, a Windows SDK and Rust via rustup. The repository pins Rust 1.98.1. The GPU needs Direct3D 12, Shader Model 6.6 and mesh shaders.

```powershell
git clone --branch codex/fps20-4gb https://github.com/Dathinel/victory-4gb.git
cd victory-4gb
cargo build --release --locked -p victory
```

Run `Launch-4GB.cmd` for the graphical launcher, or set your own executable path below. The first command with `-Show` previews the settings. The next starts the game.

```powershell
$Game = 'D:\Games\MyDump\game_scarlett_master.exe'
$VictoryOptions = 'VICTORY_OUTPUT=1280x720;VICTORY_CARD_BUFFERS_MIN_MB=1;VICTORY_CARD_BUFFERS_MB=640;VICTORY_TEXTURE_BUDGET_MB=600;VICTORY_CARD_STEPS=1'
.\scripts\play-4gb.ps1 -Exe $Game -Quality medium -More $VictoryOptions -Show
.\scripts\play-4gb.ps1 -Exe $Game -Quality medium -More $VictoryOptions
```

At 1280 × 720 output, medium renders internally at 640 × 360. It uses 0.5 internal render scale, 0.25 texture scale per dimension and water transmission lighting. The extra switches above set 1280 × 720 output, 1–640 MiB card buffers, a 600 MiB texture budget and GPU fills. These are the tested values. The low preset reduces draw distance and other effects. It was excluded from this comparison.

First runs may be slow while shaders and pipelines compile. The launcher normally removes the early pipeline list before launch to avoid sky and lighting artifacts. `-KeepEarly` preserves that list. To reproduce the measurements, keep the shader cache warm, use a separate save copy, and avoid concurrent GPU workloads.

## Live measurements

The new title bar reads **VIctory 4 GB**. It shows FPS, frame time, submission preparation, GPU wait, readback and draws once per second. The [companion dashboard](https://github.com/Dathinel/victory-4gb/tree/codex/fps20-4gb/tools/monitor) is a separate local page so it does not draw over the game. It can compare two logs, highlight slow intervals, pin a reference, and export a PNG summary or CSV. Monitor v16 opens on two measured boat runs. Earlier v8 and v9 measurements remain in the preset menu. The chart reports a P90 of interval averages. Where individual frame durations are available, a separate strip shows coverage at 50 ms and the P90 and maximum for the selected interval. Choose a matching scene and graphics profile. A dash means the counter was unavailable.

For the diagnostic build, use two PowerShell 7 windows in the monitoring checkout. Set `$Game` and `$VictoryOptions` as above. Start a new log in the first window, then start the reader in the second after the log exists.

```powershell
cargo build --release --locked -p victory --features diagnostics
$env:VICTORY_LOG = 'info'
.\scripts\play-4gb.ps1 -Exe $Game -Quality medium -More $VictoryOptions 2> .\victory-session.log
```

```powershell
.\tools\monitor\Watch-VIctory.ps1 -Log .\victory-session.log
```

Use a fresh log filename for each run. If your shell wraps stderr lines, redirect the PowerShell process from a parent shell or capture native stderr directly. The dashboard reads the game log and optionally samples GPU 0 with `nvidia-smi` every two seconds. Use `-NoGpu` to skip hardware sampling. Press Ctrl+C to stop the reader. The dashboard does not change clocks or launch a server. Diagnostic builds add overhead. Rebuild without `--features diagnostics` for normal play.

## Results on 14 December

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

- **14 Dec** · Updated the local dashboard with frame pacing, indirect and compute counts, texture pressure, GPU queue timing and synchronized NVIDIA readings. The PNG report includes the selected scene and a 50 ms coverage strip.
- **14 Dec** · Added a local performance monitor and separated intentionally excluded pipelines from those still being compiled. The title and monitor changes live in `codex/fps20-4gb`.
- **14 Dec** · [aa03d6a](https://github.com/Dathinel/victory-4gb/commit/aa03d6a6988adaa62828782ed6ba80501ea79fe4) reuses page coverage, tracks pending texture readbacks and adds `VICTORY_TABLED_BITS=1` to bypass the queue lock on known-empty slots. It remains off by default.
- **14 Dec** · [c4a0f0b](https://github.com/Dathinel/victory-4gb/commit/c4a0f0b1e337c5395af7cb91610e996f4651779e) merges overlapping readbacks in place and indexes larger batches.
- **4 Dec** · [Launcher tuning](https://github.com/Dathinel/victory-4gb/pull/66) enabled the page guard work and reserved 1 GiB for render targets.
- **November** · [Water lighting](https://github.com/Dathinel/victory-4gb/pull/39) and [ray tracing work selection](https://github.com/Dathinel/victory-4gb/pull/37) established the visual baseline.

Faces can still render black, some materials arrive late, and interior lighting is incomplete. The 4 GB profile omits rays that cannot be resolved on this path. One Wave64 compute shader used for decal relocation still fails to translate in the measured public builds. Loading and scene changes can cause long stalls. Some distant shoreline reflections have rectangular edges. Character clothing and tattoos can also show the wrong material during a scene change.

## Running main

In a checkout of `main`, use its own launcher. Its `-Scale` argument and its diagnostics build differ from the 4 GB launcher.

```powershell
cargo build --locked --profile diag -p victory --features diagnostics
.\scripts\play-4gb.ps1 -Exe 'D:\Games\MyDump\game_scarlett_master.exe' -Build diag -Scale 0.5
```

## Contributing

Report your commit, GPU and VRAM, driver, output size, scaling, cache state, scene, timing window and visible regressions. Compare matched routes and disclose dropped work. Keep the original authors and source links when porting changes. Share text and numerical results only. Keep game files, captures, dumps, private logs and keys out of issues and commits.

## Credits and license

[Marvisak and the VIctory contributors](https://github.com/Marvisak/VIctory) built the loader, runtime, Direct3D 12 backend and shader recompiler. The two development lines retain separate histories.

- `main` builds on [fxceless/victory-fork](https://github.com/fxceless/victory-fork) (hyphennn), whose [README](https://github.com/Dathinel/victory-4gb/blob/ed8e707bc8a2deb79486764cab27d293d8fa8967/README.fxceless.md) is archived here. Contributors include Kyle Soderlund (#1081, #798), sedzz (#1002, #592, #156, including a commit by ryotdev), Massive-Adrian (#799), Garu667 (#1261) and LeonardoS11 (#1260). UwUCammie's skin-bake texture uploads (#1264) also reached `coolfox-4gb`.
- codec-d/CGBJ built `cool_fox` and its GPU residency system. `coolfox-4gb` includes [DoubleGhosty's continuation](https://github.com/DoubleGhosty/cool_fox) and miaohaixiang1-netizen's NaN and mip controls. [AvatarManz](https://github.com/avatarmanz/VIctory-7900XTX) contributed threaded recording, renderer ports and scaling, with resolution patches from [ZigZagBoi1](https://github.com/ZigZagBoi1/ScarlettPort). [trustno1-coder](https://github.com/trustno1-coder/VIctory-NVIDIA) identified the ray-tracing passes behind the haze.
- [DexNom](https://github.com/DexNom/VIctory) worked on shaders, ray tracing and sparse textures. [Belobug](https://github.com/Belobug/VIctory-Belobug-AMD) contributed lighting and blending fixes, with pipeline work including romainhedouin. [myokex](https://github.com/myokex/victory-amd), Spexivus, joroyt and tightfall improved page guards. Joshua Odom corrected kernel reads. Geckomacabre and cxy0072019-sketch contributed texture readback. HLVM04, atmacafuat and tippythetaidum provided measurements and corrections. Thanks also to [FQY55kai](https://github.com/FQY55kai/ZJOU-VICTORY).

[Dathinel](https://github.com/Dathinel) integrated and tested the 4 GB profiles with [Claude Code](https://claude.com/claude-code) and [Codex](https://openai.com/codex/). On `codex/watch-ranges-4gb`, [`c4a0f0b`](https://github.com/Dathinel/victory-4gb/commit/c4a0f0b1e337c5395af7cb91610e996f4651779e) merges readback ranges. [`aa03d6a`](https://github.com/Dathinel/victory-4gb/commit/aa03d6a6988adaa62828782ed6ba80501ea79fe4) adapts page lookup ideas from Larp's [eyyun](https://github.com/larpcity/larp/commit/56e8ad001364c9a73f36d90db61b56c558f78ed6) and [talfour](https://github.com/larpcity/larp/commit/7d96eac33d2390e20879d9e961f6e989e25ab0ab) and the optional texture queue check from [ImTaneax](https://github.com/ImTaneax/VIctory-RTX3050-4gb/commit/de30f88687931d1d4b3c9e72d96b26e5312b513e).

The v9 relay option draws on Claude Code’s local m-relay experiment. Codex implemented and tested the instrumentation, opt-in scheduling changes and dashboard for Dathinel.

The code uses [GPL-3.0-or-later](LICENSE). The [asset policy](https://github.com/Dathinel/victory-4gb/blob/aa03d6a6988adaa62828782ed6ba80501ea79fe4/docs/asset-policy.md) excludes `crates/victory-formats/src/bcpack-tables.bin` from that license. Upstream consulted [ivall's XCL](https://github.com/ivall/xcl) (GPL-2.0-only) for behavior only. No XCL code is included.

Original READMEs with full credits and upstream links are preserved at [`main` · `ed8e707`](https://github.com/Dathinel/victory-4gb/blob/ed8e707bc8a2deb79486764cab27d293d8fa8967/README.md) and [`coolfox-4gb` · `fcf6ab3`](https://github.com/Dathinel/victory-4gb/blob/fcf6ab3074e84152277c7d8b1b8f6be21b0ba47a/README.md).
