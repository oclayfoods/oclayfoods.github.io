@echo off
title OCLAY website - design mode (fast, no admin)
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  start https://nodejs.org
  echo  Install Node.js LTS first.
  pause
  exit /b
)
if not exist "node_modules\next" call npm install
echo.
echo  Design mode: changes in the code show instantly at http://localhost:3000
echo  Admin page, uploads and payments do NOT work here. Use START-WEBSITE.bat for those.
echo.
start "" cmd /c "timeout /t 10 /nobreak >nul & start http://localhost:3000"
call npm run dev
pause
