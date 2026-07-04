from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.api.deps import require_teacher_or_admin
from backend.app.core.config import settings
from backend.app.db.models import AuditLog, Student
from backend.app.db.session import get_db
from backend.app.schemas import BulkPredictResponse, PredictBulkRequest, PredictRequest, PredictResponse, PredictStudentResponse
from backend.app.services.alerts import send_risk_alert
from backend.app.services.ml_service import predict_risk


router = APIRouter(tags=["predictions"])


def _build_prediction_response(*, student_id: int | None, attendance_pct: float, avg_marks: float, assignment_completion_rate: float, study_hours_score: float) -> PredictStudentResponse:
    probability, label, shap_values, top_risk_factor, recommendation = predict_risk(
        attendance_pct,
        avg_marks,
        assignment_completion_rate,
        study_hours_score,
    )
    response = PredictStudentResponse(
        student_id=student_id or 0,
        risk_score=probability,
        risk_label=label,
        shap_values=shap_values,
        top_risk_factor=top_risk_factor,
        recommendation=recommendation,
        probability=probability,
        label=label,
    )
    return response


def _persist_score(db: Session, action: str, details: str) -> None:
    db.add(AuditLog(action=action, details=details))
    db.commit()


@router.post("/predict", response_model=PredictResponse)
@router.post("/predictions/score", response_model=PredictResponse)
def score(payload: PredictRequest, db: Session = Depends(get_db), _: object = Depends(require_teacher_or_admin)) -> PredictResponse:
    response = _build_prediction_response(
        student_id=None,
        attendance_pct=payload.attendance_pct,
        avg_marks=payload.avg_marks,
        assignment_completion_rate=payload.assignment_completion_rate,
        study_hours_score=payload.study_hours_score,
    )
    _persist_score(db, "prediction.score", f"Scored payload with probability={response.risk_score:.4f}")
    return PredictResponse(**response.model_dump(exclude={"student_id"}))


@router.post("/predict/student/{student_id}", response_model=PredictStudentResponse)
@router.post("/predictions/predict/student/{student_id}", response_model=PredictStudentResponse)
def predict_student(student_id: int, db: Session = Depends(get_db), _: object = Depends(require_teacher_or_admin)) -> PredictStudentResponse:
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    response = _build_prediction_response(
        student_id=student.id,
        attendance_pct=student.attendance_pct,
        avg_marks=student.avg_marks,
        assignment_completion_rate=student.assignment_completion_rate,
        study_hours_score=student.study_hours_score,
    )
    _persist_score(db, "prediction.student", f"Scored student {student.id} with probability={response.risk_score:.4f}")

    if response.risk_score > 0.7:
        send_risk_alert(settings.alert_recipient, student.name, response.risk_score, response.risk_label)

    return response


@router.post("/predict/bulk", response_model=BulkPredictResponse)
@router.post("/predictions/predict/bulk", response_model=BulkPredictResponse)
def predict_bulk(payload: PredictBulkRequest, db: Session = Depends(get_db), _: object = Depends(require_teacher_or_admin)) -> BulkPredictResponse:
    students = db.query(Student).filter(Student.id.in_(payload.student_ids)).all()
    found_ids = {student.id for student in students}
    missing_ids = [student_id for student_id in payload.student_ids if student_id not in found_ids]
    if missing_ids:
        raise HTTPException(status_code=404, detail=f"Students not found: {missing_ids}")

    items = []
    for student in students:
        items.append(
            _build_prediction_response(
                student_id=student.id,
                attendance_pct=student.attendance_pct,
                avg_marks=student.avg_marks,
                assignment_completion_rate=student.assignment_completion_rate,
                study_hours_score=student.study_hours_score,
            )
        )

    _persist_score(db, "prediction.bulk", f"Scored bulk request for {len(items)} students")
    return BulkPredictResponse(items=items)
