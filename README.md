# EduPredict AI

Full-stack project combining Data Science, Machine Learning, FastAPI, PostgreSQL, React, and Power BI.

## Installed in this workspace

- Frontend scaffold: React + Vite (TypeScript)
- Frontend packages: React Router, Chart.js, Recharts, Axios, JWT decode, Tailwind toolchain
- Python environment: `.venv` configured for project
- Backend requirements file with FastAPI + ML stack
- Backend starter app: health endpoint at `/health`
- Docker compose for PostgreSQL

## 1) Quick start (local)

```powershell
# from project root
./scripts/setup_all.ps1
./scripts/run_dev.ps1
```

Frontend: http://localhost:5173  
Backend API docs: http://localhost:8000/docs

## 1.1) Week 1 workflow

```powershell
# from project root
.\.venv\Scripts\python.exe scripts\generate_student_dataset.py
.\.venv\Scripts\python.exe -m ml.pipelines.etl
```

Then open the EDA notebook at `ml/notebooks/01_Week1_EDA.ipynb`.

The Week 1 notebook covers:
- dataset loading
- class imbalance check
- histograms, boxplots, and correlation heatmap
- feature engineering preview
- preprocessing pipeline preview

## 2) What you must do yourself

1. Install system tools (once):
   - Python 3.12+
   - Node.js 20+
   - Git
   - Docker Desktop
   - PostgreSQL client tools (optional but useful)
   - Power BI Desktop
2. Create `.env` files for backend/frontend secrets:
   - DB URL, JWT secret, token expiry
3. Start PostgreSQL:
   - Use local PostgreSQL or `infra/docker/docker-compose.yml`
4. Build database schema:
   - Create tables: Users, Students, Attendance, Assignments, Exams, Predictions, AuditLogs
5. Bring your datasets:
   - Place CSV files in `data/raw/`
6. Implement ETL and feature engineering:
   - Missing values, duplicates, outliers
   - Attendance %, average marks, assignment completion, study-hours score
7. Train models:
   - Logistic Regression, Decision Tree, Random Forest, XGBoost
8. Add evaluation and explainability:
   - Accuracy, Precision, Recall, F1, ROC-AUC
   - SHAP values and feature importance
9. Build dashboards:
   - React KPI dashboard + charts
   - Power BI dashboards (performance, risk, subject/monthly trends)
10. Deployment:
   - Backend on Render/Railway
   - Frontend on Vercel/Netlify
   - Cloud PostgreSQL

## 3) Current action checklist

- Generate the raw dataset with `scripts/generate_student_dataset.py`
- Run ETL with `python -m ml.pipelines.etl`
- Open `ml/notebooks/01_Week1_EDA.ipynb` and export plots for the portfolio
- Review the at-risk class balance and decide whether to use class weights or SMOTE later
- Continue to Week 2: AutoML and model comparison

## 4) Week 2 workflow

```powershell
# from project root
.\.venv\Scripts\python.exe -m ml.pipelines.compare_models_pycaret
```

Open `ml/notebooks/02_Week2_PyCaret_AutoML.ipynb` to:
- run `setup()` and understand PyCaret preprocessing
- compare models and capture the 15-model table for the README
- create and tune the XGBoost model
- finalize the best model on 100% of the data
- export the comparison CSV to `ml/reports/pycaret_model_comparison.csv`

If PyCaret is not installed yet, the workflow falls back to the existing sklearn benchmark and still exports the comparison CSV.

## 5) Python dependencies file

## 6) Week 3 workflow

```powershell
# from project root
.\.venv\Scripts\python.exe -m ml.pipelines.generate_shap
```

Open `ml/notebooks/03_Week3_SHAP_Explainability.ipynb` to review:
- global SHAP beeswarm plot
- SHAP bar chart with mean absolute contributions
- waterfall plot for a single student
- exported SHAP JSON dictionary per student
- the extended FastAPI prediction response fields

## 7) Week 4 workflow

Week 4 expands the FastAPI backend with full prediction endpoints, student detail lookup, bulk prediction, role-based access, PostgreSQL-ready ORM models, and optional email alerts.

New endpoints:
- `POST /predict`
- `POST /predict/student/{id}`
- `POST /predict/bulk`
- `GET /students/{id}`
- `GET /students`
- `POST /students`
- `PUT /students/{id}`
- `DELETE /students/{id}`

Environment variables added in `.env.example`:
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USERNAME`
- `SMTP_PASSWORD`
- `SMTP_SENDER`
- `ALERT_RECIPIENT`

## 8) Week 5 workflow

The frontend now uses a routed app shell with these pages:
- `/` Dashboard
- `/students` Student management
- `/predict` Prediction workspace
- `/insights` Model insights

The production frontend container is in [frontend/Dockerfile](frontend/Dockerfile) and serves the built app through nginx with SPA routing support from [frontend/nginx.conf](frontend/nginx.conf).

Quick check:
```powershell
cd frontend
npm run build
```

`backend/requirements.txt` includes:
- FastAPI stack
- Auth/JWT stack
- Data science + ML stack
- Testing stack

`pickle` is part of Python standard library, so it is not installed with pip.
