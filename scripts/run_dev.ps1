$ErrorActionPreference = "Stop"

Set-Location "$PSScriptRoot\.."

Write-Host "Starting frontend (Vite) on http://localhost:5173" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PWD/frontend'; npm run dev"

Write-Host "Starting backend (FastAPI) on http://localhost:8000" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PWD'; ./.venv/Scripts/python.exe -m uvicorn backend.app.main:app --reload"

Write-Host "Both services launched in new terminals." -ForegroundColor Green
