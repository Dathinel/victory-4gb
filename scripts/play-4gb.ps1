<#
.SYNOPSIS
  Starts the title on a small card (measured on an RTX 3050 Laptop 4 GB, Series S profile).

.DESCRIPTION
  -Quality picks a preset; -TextureScale, -RenderScale and -TextureBudgetMB override it.

    low     textures at 0.25, render scale 0.5   (the set every measurement in the README uses)
    medium  textures at 0.5,  render scale 0.5
    high    textures at 1,    the title's own render size, 2,500 MB of textures (slow; a look, not a way to play)

  Texture scale is per side: 0.5 keeps a quarter of a texture's bytes, 0.25 a sixteenth
  (VICTORY_TEXTURE_DROP_MIPS 1 and 2). On a 4 GB card the layer lets title textures fill about
  840 MB and no more, so a smaller scale means more textures present, not only smaller ones.

  Render scale 0.5 uses the title's own upscaler. "native" leaves the Series S profile as it is
  (two thirds, FSR4). A full-size render does not exist on this profile: the title stops at its
  own render-target pool check.

  The sea's light (three compute programs that 32-lane cards refuse otherwise) is on by default:
  about 3 % of the frame on the RTX 3050 Laptop. -NoWaterLight leaves it out.

  -NoDefrag leaves the decal heap's defrag out: 9 to 25 ms a frame faster on the RTX 3050 Laptop (card time 37 to 14 ms
  at sea, 55 to 35 ms in the prison cell), no difference seen in the picture over 3 runs each way in those two
  scenes; decals such as bottle labels are said to come out black without it and were not in view.
  -LowEngine lowers shadow, volumetric, tree tessellation, grass-shadow and tessellation work in the title's engine.
  -JoinBarriers joins barrier calls into fewer, larger ones.
  -Sharpen sharpens the 3D picture after upscaling.
  -Aniso4 caps anisotropic filtering at 4x.
  -NoSharedGuard turns the shared-memory pressure guard off.
  -KeepEarly keeps the list of pipelines to start during loading (see below: with it the picture
  comes out in bands of colour and without clouds on most warm starts).

.EXAMPLE
  scripts\play-4gb.ps1 -Exe 'D:\Games\MyDump\game_scarlett_master.exe'
.EXAMPLE
  scripts\play-4gb.ps1 -Exe '...' -Quality low -TextureScale 0.5
.EXAMPLE
  scripts\play-4gb.ps1 -Exe '...' -Quality high -Show
#>
param(
    [Parameter(Mandatory)][string]$Exe,
    [ValidateSet('low', 'medium', 'high')][string]$Quality = 'low',
    [ValidateSet('1', '0.5', '0.25')][string]$TextureScale,
    [ValidateSet('0.5', 'native')][string]$RenderScale,
    [int]$TextureBudgetMB,
    # Leaves the water's transmission programs untranslated, as before (dark sea, about 3 % less frame).
    [switch]$NoWaterLight,
    # The title's own level-of-detail settings lowered (LOD scale 0.35 for Series S's 0.5, small objects
    # culled 2.5 times sooner, vehicles half a level down): fewer draws a frame, less far away.
    [switch]$LessFar,
    # The engine's shadow, volumetric, tree tessellation, grass-shadow and tessellation settings lowered.
    [switch]$LowEngine,
    # Leaves the decal heap's defrag out: several milliseconds of card time a frame on 4 GB cards;
    # without it decals such as bottle labels can come out black.
    [switch]$NoDefrag,
    # Holds barrier calls and makes them in fewer, larger groups.
    [switch]$JoinBarriers,
    # Sharpens the 3D picture after upscaling; the UI stays as it is.
    [switch]$Sharpen,
    # Caps anisotropic filtering at 4x for less texture work on oblique surfaces.
    [switch]$Aniso4,
    # Turns the shared-memory pressure guard off.
    [switch]$NoSharedGuard,
    # Keeps early-pipelines.txt (removed before each start otherwise).
    [switch]$KeepEarly,
    # The layer's executable; target\release\victory.exe of this checkout if not given, else
    # target\diag\victory.exe. The release build has no diagnostics counters in it and is the
    # faster of the two here.
    [string]$Victory,
    # More switches, or other values for the ones set here: 'VICTORY_X=1', 'VICTORY_Y=' (empty: not set); several in one string with ";" between.
    [string[]]$More,
    # Prints the switches and starts nothing.
    [switch]$Show
)
if (-not $Victory) {
    $Victory = Join-Path $PSScriptRoot '..\target\release\victory.exe'
    if (-not (Test-Path $Victory)) { $Victory = Join-Path $PSScriptRoot '..\target\diag\victory.exe' }
}

$presets = @{
    low    = @{ Texture = '0.25'; Render = '0.5';    Budget = 0 }
    medium = @{ Texture = '0.5';  Render = '0.5';    Budget = 0 }
    high   = @{ Texture = '1';    Render = 'native'; Budget = 2500 }
}
$p = $presets[$Quality]
if ($TextureScale) { $p.Texture = $TextureScale }
if ($RenderScale) { $p.Render = $RenderScale }
if ($PSBoundParameters.ContainsKey('TextureBudgetMB')) { $p.Budget = $TextureBudgetMB }

$set = [ordered]@{
    VICTORY_LEVELS_ON_DEMAND  = '1'
    VICTORY_TEXTURE_NO_WAIT   = '1'
    VICTORY_AMBIENT           = '0.8'
    VICTORY_AMBIENT_AIR       = '1.5'
    VICTORY_AMBIENT_SETTLE    = '250,3'
    VICTORY_AMBIENT_MARCH     = '3'
    VICTORY_FILL_TITLE        = '1'
    VICTORY_RELAY_COPY        = '1'
    VICTORY_CARD_REHASH_RUNS  = '1'
    VICTORY_JOIN_COPIES       = '1'
    VICTORY_INDIRECT_WINDOW   = '1'
    VICTORY_INDIRECT_BATCH    = '2'
    VICTORY_NAN_SCRUB         = '1'
    # Since the merge of upstream's main the programs that animate and draw hair strands are left out
    # unless asked for; without this every character has cropped hair (reported on an RTX 2050, #52).
    VICTORY_HAIR              = '1'
    # The title ends itself when its main loop has not ticked for 30 s, as while its first frames
    # wait for their pipelines on a cold cache; this keeps its watchdog starting over (build 1.0.2.1).
    VICTORY_POKE              = 'b99f876b74d4a77f@71b6330:1'
    VICTORY_BAKE_SOURCES      = 'full'
    VICTORY_TEXTURE_DROP_MIPS = @{ '1' = '0'; '0.5' = '1'; '0.25' = '2' }[$p.Texture]
}
if ($p.Render -eq '0.5') {
    $set.VICTORY_UPSCALER = '6'
    $set.VICTORY_RENDER_SCALE = '0.5'
}
# The three water transmission programs (the light through the sea, and underwater) translate on
# 32-lane cards only with the wave-wide form tried last. Without them the sea is a dark grey-blue.
if (-not $NoWaterLight) { $set.VICTORY_WAVE_WIDE = 'last' }
if ($LessFar) {
    $set.VICTORY_LOD_SCALE = '0.35'
    $set.VICTORY_SMALL_CULL = '2.5'
    $set.VICTORY_VEHICLE_LOD_BIAS = '0.5'
}
if ($LowEngine) {
    $set.VICTORY_LOW_SHADOWS = '1'
    $set.VICTORY_LOW_VOLUMETRIC = '1'
    $set.VICTORY_TREE_TESS = '0'
    $set.VICTORY_GRASS_SHADOWS = '0'
    $set.VICTORY_SHADOW_EXTRAS = '0'
    $set.VICTORY_TESS_LOW = '1'
}
if ($JoinBarriers) { $set.VICTORY_JOIN_BARRIERS = '1' }
if ($Sharpen) { $set.VICTORY_SHARPEN = '0.55' }
if ($Aniso4) { $set.VICTORY_MAX_ANISO = '4' }
if ($NoSharedGuard) { $set.VICTORY_SHARED_PRESSURE = '0' }
if ($p.Budget -gt 0) { $set.VICTORY_TEXTURE_BUDGET_MB = "$($p.Budget)" }
# rt_off_hashes.txt: the ray-tracing resolves (trustno1-coder's list). rt_work_off_hashes.txt: work done
# only for ray tracing, which does not run here: the 41 bvh_skinning programs (about 22 ms of card
# time a frame), the probes' CS_Primary_GatherCopy (about 50 ms) and three more passes of the light
# probes (GatherVBuffer, ShadeCopy, RegisterAllocationRequests: about 19 ms), whose light the ambient
# stand-in already replaces.
$skip = 'rt_off_hashes.txt', 'rt_work_off_hashes.txt' | ForEach-Object { Join-Path $PSScriptRoot $_ } |
    Where-Object { Test-Path $_ } | ForEach-Object { (Get-Content $_ -Raw) -replace '\s', '' }
if ($NoDefrag) { $skip = @($skip | Where-Object { $_ }) + '02384a60fda6f2d0', '22338086ea4c5364' }
# VICTORY_LEAVE_OUT, not VICTORY_SKIP_PIPELINES: the latter exists in diagnostics builds only.
if ($skip) { $set.VICTORY_LEAVE_OUT = $skip -join ',' }
# -More wins over everything above; an empty value takes the switch out.
foreach ($pair in ($More | ForEach-Object { "$_" -split ";" } | Where-Object { $_.Trim() })) {
    $name, $value = "$pair".Split('=', 2)
    $name = $name.Trim()
    if ($name -notmatch '^VICTORY_[A-Z0-9_]+$') { throw "-More expects VICTORY_NAME=value, not '$pair'" }
    if ($value) { $set[$name] = $value.Trim() } else { $set.Remove($name) }
}

"quality ${Quality}: textures at $($p.Texture), render scale $($p.Render)" + $(if ($p.Budget) { ", $($p.Budget) MB of textures" })
if ($Show) {
    $set.GetEnumerator() | ForEach-Object {
        $v = $_.Value; if ($v.Length -gt 60) { $v = $v.Substring(0, 40) + "... ($($v.Length) characters)" }
        "$($_.Key)=$v"
    }
    return
}
if (-not (Test-Path $Victory)) { throw "no ${Victory}: build it first (cargo build --release -p victory)" }
if (-not (Test-Path $Exe)) { throw "no $Exe" }
# The list of pipelines to start during loading is removed before each start: with it 6 of 7 warm
# starts on the RTX 3050 Laptop came out in bands of colour and without clouds, and 2 of 2 without it
# were clean (cool_fox issue 59). The pipelines still come from the host's library, in about 20 s
# after the world loads; the list is written again during play.
# shortcut: looks in VICTORY_CACHE_DIR or %LOCALAPPDATA%\victory\cache only, not a cache_dir set in the config file; drop this when the early start is fixed in the layer.
if (-not $KeepEarly) {
    $cache = if ($set.VICTORY_CACHE_DIR) { $set.VICTORY_CACHE_DIR } elseif ($env:VICTORY_CACHE_DIR) { $env:VICTORY_CACHE_DIR } else { Join-Path $env:LOCALAPPDATA 'victory\cache' }
    Remove-Item (Join-Path $cache 'pipelines\early-pipelines.txt') -ErrorAction SilentlyContinue
}
$set.GetEnumerator() | ForEach-Object { Set-Item "env:$($_.Key)" $_.Value }
& $Victory run $Exe --console series-s --execute
