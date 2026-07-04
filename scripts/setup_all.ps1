Param(
    [switch]$SkipPython,
    [switch]$SkipFrontend
)

$ErrorActionPreference = "Stop"

Write-Host "Setting up EduPredict AI project..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\.."

if (-not $SkipPython) {
    Write-Host "[1/2] Installing Python dependencies..." -ForegroundColor Yellow
    if (-not (Test-Path ".venv/Scripts/python.exe")) {
        py -m venv .venv
    }
    & ".venv/Scripts/python.exe" -m pip install --upgrade pip
    & ".venv/Scripts/python.exe" -m pip install -r backend/requirements.txt
}

if (-not $SkipFrontend) {
    Write-Host "[2/2] Installing frontend dependencies..." -ForegroundColor Yellow
    Set-Location "frontend"
    npm install
    Set-Location ".."
}

Write-Host "Setup complete." -ForegroundColor Green
