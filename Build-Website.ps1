$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

$bundledPnpm = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\fallback\pnpm.cmd'
if (Test-Path -LiteralPath $bundledPnpm) {
    & $bundledPnpm run build
} elseif (Get-Command pnpm -ErrorAction SilentlyContinue) {
    pnpm run build
} elseif (Get-Command npm -ErrorAction SilentlyContinue) {
    npm run build
} else {
    throw 'Install Node.js 20 or newer (including npm), then run this script again.'
}

if ($LASTEXITCODE -ne 0) { throw "Website build failed with exit code $LASTEXITCODE" }
Write-Host "Host-ready website files: $(Join-Path $PSScriptRoot 'dist')"
