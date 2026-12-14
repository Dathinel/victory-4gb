# Exercise only these two pure reader routines. No hardware access.
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$path = Join-Path $PSScriptRoot 'Watch-VIctory.ps1'
$issues=$null
$tree = [Management.Automation.Language.Parser]::ParseFile($path,[ref]$null,[ref]$issues)
if ($issues.Count) { throw $issues[0] }
$parts = $tree.FindAll({param($n) $n -is [Management.Automation.Language.FunctionDefinitionAst] -and
    $n.Name -in @('ConvertFrom-VictoryGpuCsv','Get-VictoryGpuReading')},$false)
foreach($part in $parts) { . ([scriptblock]::Create($part.Extent.Text)) }
$state = @{delay=0;skip=0}
$script:calls = 0
function Get-VictoryGpuSample([string]$Exe) {
    if ($Exe -ne 'fixture') { throw 'Unexpected sample' }
    $script:calls++
    if ($script:calls -ge 2 -and $script:calls -le 4) { throw 'timeout' }
    ConvertFrom-VictoryGpuCsv "$script:calls,3455,4096,1900,74,N/A"
}
$reads = @(foreach ($i in 1..10) {
    $nv = Get-VictoryGpuReading 'fixture' $state 3>$null
    if ($null -eq $nv) { '-' } else {
        if ($null -ne $nv.power -or $nv.temp -ne 74) { throw 'bad GPU data' }
        [string]$nv.util
    }
})
if (($reads -join ',') -ne '1,-,-,-,-,-,-,-,5,6' -or $state.delay -ne 0) { throw "retry sequence: $reads" }
'GPU sampling retry and missing values OK'
