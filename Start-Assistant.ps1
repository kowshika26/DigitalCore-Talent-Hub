$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
$python = Join-Path $PSScriptRoot 'assistant\.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $python)) {
    if (Get-Command py -ErrorAction SilentlyContinue) { py -3 -m venv assistant\.venv }
    else { python -m venv assistant\.venv }
    if ($LASTEXITCODE -ne 0) { throw "Install Python 3.12 and try again." }
}
& $python -m pip install -r assistant/requirements.txt
if ($LASTEXITCODE -ne 0) { throw "Python dependency installation failed." }
& $python -m unittest assistant.test_service
if ($LASTEXITCODE -ne 0) { throw "Assistant tests failed." }
& $python -m uvicorn assistant.main:app --host 127.0.0.1 --port 8011
