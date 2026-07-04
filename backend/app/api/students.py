from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.api.deps import get_current_user, require_teacher_or_admin
from backend.app.db.models import AuditLog, Prediction, Student
from backend.app.db.session import get_db
from backend.app.schemas import StudentCreate, StudentRead, StudentUpdate
from backend.app.services.ml_service import predict_risk


router = APIRouter(prefix="/students", tags=["students"])


@router.get("", response_model=list[StudentRead])
def list_students(db: Session = Depends(get_db), _: object = Depends(require_teacher_or_admin)) -> list[Student]:
    return db.query(Student).order_by(Student.id.desc()).all()


@router.get("/{student_id}", response_model=StudentRead)
def get_student(student_id: int, db: Session = Depends(get_db), _: object = Depends(require_teacher_or_admin)) -> Student:
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.post("", response_model=StudentRead, status_code=status.HTTP_201_CREATED)
def create_student(payload: StudentCreate, db: Session = Depends(get_db), _: object = Depends(require_teacher_or_admin)) -> Student:
    probability, label, _, top_risk_factor, recommendation = predict_risk(
        payload.attendance_pct,
        payload.avg_marks,
        payload.assignment_completion_rate,
        payload.study_hours_score,
    )

    student = Student(
        name=payload.name,
        attendance_pct=payload.attendance_pct,
        avg_marks=payload.avg_marks,
        assignment_completion_rate=payload.assignment_completion_rate,
        study_hours_score=payload.study_hours_score,
        risk_probability=probability,
        risk_level=label,
    )
    db.add(student)
    db.flush()

    prediction = Prediction(student_id=student.id, probability=probability, label=label, model_name="xgboost")
    db.add(prediction)
    db.add(AuditLog(action="student.create", details=f"Created student {student.name}; top factor={top_risk_factor}; recommendation={recommendation}"))
    db.commit()
    db.refresh(student)
    return student


@router.put("/{student_id}", response_model=StudentRead)
def update_student(student_id: int, payload: StudentUpdate, db: Session = Depends(get_db), _: object = Depends(require_teacher_or_admin)) -> Student:
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(student, key, value)

    probability, label, _, top_risk_factor, recommendation = predict_risk(
        student.attendance_pct,
        student.avg_marks,
        student.assignment_completion_rate,
        student.study_hours_score,
    )
    student.risk_probability = probability
    student.risk_level = label

    db.add(AuditLog(action="student.update", details=f"Updated student {student.id}; top factor={top_risk_factor}; recommendation={recommendation}"))
    db.commit()
    db.refresh(student)
    return student


@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_student(student_id: int, db: Session = Depends(get_db), _: object = Depends(require_teacher_or_admin)) -> None:
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    db.delete(student)
    db.add(AuditLog(action="student.delete", details=f"Deleted student {student_id}"))
    db.commit()
