@echo off
setlocal
cd /d "%~dp0"
if not exist "package.json" (
 echo This is an incomplete folder. Use the complete DigitalCore project.
 exit /b 1
)
set "PY=assistant\.venv\Scripts\python.exe"
if not exist "%PY%" (
 where py >nul 2>nul
 if errorlevel 1 (
  python -m venv assistant\.venv || exit /b 1
 ) else (
  py -3 -m venv assistant\.venv || exit /b 1
 )
)
"%PY%" -m pip install -r assistant\requirements.txt || exit /b 1
"%PY%" -m unittest assistant.test_service || exit /b 1
if not exist "node_modules\.bin\vinext.cmd" (
 call npm.cmd ci || exit /b 1
)
call npm.cmd test || exit /b 1
if not exist "dist\server\wrangler.json" (
 call npm.cmd run build || exit /b 1
)
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --command "CREATE TABLE IF NOT EXISTS spaces (owner text PRIMARY KEY NOT NULL, rev integer NOT NULL, body text NOT NULL)" || exit /b 1
start "DigitalCore API and Reports" cmd.exe /k assistant\.venv\Scripts\python.exe -m uvicorn assistant.main:app --host 127.0.0.1 --port 8011
call npm.cmd run dev
