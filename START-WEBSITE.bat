@echo off
title OCLAY website (full: shop + admin + uploads + payments)
cd /d "%~dp0"
echo.
echo  ==========================================================
echo    OCLAY website - full version with ADMIN page
echo  ==========================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js is not installed. Opening the download page...
  echo  Install the "LTS" version, then double-click this file again.
  start https://nodejs.org
  pause
  exit /b
)
if not exist ".dev.vars" (
  copy ".dev.vars.example" ".dev.vars" >nul
  echo  Created .dev.vars  - admin password is:  oclay@123
  echo  (Change it any time: open .dev.vars in Notepad.)
  echo.
)
if not exist "node_modules\next" (
  echo  First time only: installing website packages. Needs internet, 1 to 3 minutes...
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo  Install failed. Take a screenshot of this window and send it to Claude.
    pause
    exit /b
  )
)
echo.
echo  Building the website (about 1 minute)... then open:
echo.
echo     Website :  http://localhost:8788
echo     Admin   :  http://localhost:8788/admin/     (password is in .dev.vars)
echo.
echo  Keep this window open while you use it. Close it to stop.
echo  Photos/videos you upload here stay on THIS computer only (folder .wrangler).
echo.
start "" cmd /c "timeout /t 75 /nobreak >nul & start http://localhost:8788/admin/"
call npm run preview
pause
