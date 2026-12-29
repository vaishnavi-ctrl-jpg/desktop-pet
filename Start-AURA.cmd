@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
 echo Run Setup-Local.cmd once before launching AURA Local Pilot.
 pause
 exit /b 1
)
where node.exe >nul 2>nul
if errorlevel 1 (
 echo Install Node.js LTS from https://nodejs.org/ first, then run this again.
 pause
 exit /b 1
)
if not exist "node_modules\electron\dist\electron.exe" (
 echo Installing AURA's free desktop runtime. Internet is required once.
 call npm install
 if errorlevel 1 (
  echo Installation did not finish. Check your internet connection.
  pause
  exit /b 1
 )
)
call npm start
if errorlevel 1 pause
