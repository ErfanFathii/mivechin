@echo off
setlocal
cd /d "%~dp0"
title Mivechin - local shop
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 24 to run this project.
  pause
  exit /b 1
)
set PORT=3220
node -e "fetch('http://127.0.0.1:3220/api/shop').then(r=>r.json()).then(data=>process.exit(data.products ? 0 : 1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" http://127.0.0.1:3220/
  exit /b 0
)
node server.js --open
if errorlevel 1 pause
