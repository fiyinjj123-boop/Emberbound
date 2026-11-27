$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

$bundledPnpm = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\fallback\pnpm.cmd'
if (Test-Path -LiteralPath $bundledPnpm) {
    $packageManager = $bundledPnpm
    $isNpm = $false
} elseif (Get-Command pnpm -ErrorAction SilentlyContinue) {
    $packageManager = (Get-Command pnpm).Source
    $isNpm = $false
} elseif (Get-Command npm -ErrorAction SilentlyContinue) {
    $packageManager = (Get-Command npm).Source
    $isNpm = $true
} else {
    throw 'Install Node.js 20 or newer (including npm), then run this script again.'
}

if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'node_modules'))) {
    & $packageManager install
    if ($LASTEXITCODE -ne 0) { throw 'Could not install website dependencies.' }
}

if ($isNpm) { & $packageManager run dev -- --host 0.0.0.0 }
else { & $packageManager run dev }
