from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.app.api.deps import get_current_user
from backend.app.db.models import AuditLog, Student
from backend.app.db.session import get_db
from backend.app.schemas import AuditLogRead, KPIResponse


router = APIRouter(prefix="/analytics", tags=["analytics"])
PROJECT_ROOT = Path(__file__).resolve().parents[3]


@router.get("/kpis", response_model=KPIResponse)
def kpis(db: Session = Depends(get_db), _: object = Depends(get_current_user)) -> KPIResponse:
    total_students = db.query(func.count(Student.id)).scalar() or 0
    avg_attendance = db.query(func.avg(Student.attendance_pct)).scalar() or 0
    avg_marks = db.query(func.avg(Student.avg_marks)).scalar() or 0

    high_risk = db.query(func.count(Student.id)).filter(Student.risk_level == "high").scalar() or 0
    medium_risk = db.query(func.count(Student.id)).filter(Student.risk_level == "medium").scalar() or 0
    low_risk = db.query(func.count(Student.id)).filter(Student.risk_level == "low").scalar() or 0

    return KPIResponse(
        total_students=total_students,
        average_attendance=round(float(avg_attendance), 2),
        average_marks=round(float(avg_marks), 2),
        high_risk_students=high_risk,
        medium_risk_students=medium_risk,
        low_risk_students=low_risk,
    )


@router.get("/risk-distribution")
def risk_distribution(db: Session = Depends(get_db), _: object = Depends(get_current_user)) -> dict[str, int]:
    rows = (
        db.query(Student.risk_level, func.count(Student.id))
        .group_by(Student.risk_level)
        .all()
    )
    return {level: count for level, count in rows}


@router.get("/audit-logs", response_model=list[AuditLogRead])
def audit_logs(db: Session = Depends(get_db), _: object = Depends(get_current_user)) -> list[AuditLog]:
    return db.query(AuditLog).order_by(AuditLog.id.desc()).limit(200).all()


@router.get("/model-comparison")
def model_comparison(_: object = Depends(get_current_user)) -> list[dict[str, object]]:
    path = PROJECT_ROOT / "ml" / "reports" / "pycaret_model_comparison.csv"
    if not path.exists():
        path = PROJECT_ROOT / "ml" / "reports" / "model_benchmark.csv"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Model comparison report not found")
    return pd.read_csv(path).to_dict(orient="records")


@router.get("/shap-summary")
def shap_summary(_: object = Depends(get_current_user)) -> list[dict[str, object]]:
    path = PROJECT_ROOT / "ml" / "reports" / "shap_summary.csv"
    if not path.exists():
        raise HTTPException(status_code=404, detail="SHAP summary report not found")
    return pd.read_csv(path).to_dict(orient="records")
