@echo off
title The Faith School - Developed by Syed Muhammad Tayyab
cd /d "%~dp0"
echo.
echo   ============================================
echo     The Faith School - Website + Admin Panel
echo     Developed by Syed Muhammad Tayyab
echo   ============================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo   Node.js is not installed. Download the LTS version from https://nodejs.org
  pause
  exit /b
)
if not exist "node_modules\express" (
  echo   First run: downloading required files. This needs internet and takes about 1 minute...
  echo.
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo   Download failed. Check your internet connection and double-click this file again.
    pause
    exit /b
  )
)
echo.
echo   Website:      http://localhost:3000
echo   Admin panel:  http://localhost:3000/admin
echo   Login:        admin@thefaithschool.com  /  FaithAdmin@123
echo.
echo   Keep this window open while using the site. Close it to stop.
echo.
start "" cmd /c "timeout /t 4 >nul & start http://localhost:3000/admin"
node server.js
pause
