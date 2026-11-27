@echo off
title Emberbound Online
set "PORT=4173"
set "OPEN_BROWSER=1"
set "EMBER_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%EMBER_NODE%" set "EMBER_NODE=node"
pushd "%~dp0.."
 powershell.exe -NoProfile -Command "try { Invoke-WebRequest 'http://127.0.0.1:4173/' -TimeoutSec 1 | Out-Null; exit 0 } catch { exit 1 }"
if not errorlevel 1 (
  start "" "http://127.0.0.1:4173/"
  popd
  exit /b 0
)
"%EMBER_NODE%" server.mjs
if errorlevel 1 pause
popd
