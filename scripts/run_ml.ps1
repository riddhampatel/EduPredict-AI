$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot\.."

Write-Host "Running ETL pipeline..." -ForegroundColor Cyan
& ".venv/Scripts/python.exe" ml/pipelines/etl.py

Write-Host "Training and benchmarking ML models..." -ForegroundColor Cyan
& ".venv/Scripts/python.exe" ml/pipelines/train_model.py

Write-Host "Generating SHAP summary..." -ForegroundColor Cyan
& ".venv/Scripts/python.exe" ml/pipelines/generate_shap.py

Write-Host "ML pipeline complete." -ForegroundColor Green
