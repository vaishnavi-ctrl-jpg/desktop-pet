@echo off
cd /d "%~dp0"
python -c "import sys; assert (3,11) <= sys.version_info[:2] <= (3,13)" || exit /b 1
if not exist ".venv\Scripts\python.exe" python -m venv .venv
.venv\Scripts\python.exe -m pip install --only-binary=:all: -r requirements.txt || exit /b 1
call npm.cmd ci --no-audit --no-fund || exit /b 1
echo Setup complete. Run Start-AURA.cmd.
