from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    role: str = "student"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class StudentBase(BaseModel):
    name: str
    attendance_pct: float = Field(ge=0, le=100)
    avg_marks: float = Field(ge=0, le=100)
    assignment_completion_rate: float = Field(ge=0, le=100)
    study_hours_score: float = Field(ge=0, le=100)


class StudentCreate(StudentBase):
    pass


class StudentUpdate(BaseModel):
    name: str | None = None
    attendance_pct: float | None = Field(default=None, ge=0, le=100)
    avg_marks: float | None = Field(default=None, ge=0, le=100)
    assignment_completion_rate: float | None = Field(default=None, ge=0, le=100)
    study_hours_score: float | None = Field(default=None, ge=0, le=100)


class StudentRead(StudentBase):
    id: int
    risk_probability: float
    risk_level: str
    created_at: datetime

    model_config = {"from_attributes": True}


class PredictRequest(BaseModel):
    attendance_pct: float = Field(ge=0, le=100)
    avg_marks: float = Field(ge=0, le=100)
    assignment_completion_rate: float = Field(ge=0, le=100)
    study_hours_score: float = Field(ge=0, le=100)


class PredictBulkRequest(BaseModel):
    student_ids: list[int] = Field(min_length=1)


class PredictStudentResponse(BaseModel):
    student_id: int
    risk_score: float
    risk_label: str
    shap_values: dict[str, float]
    top_risk_factor: str
    recommendation: str
    probability: float
    label: str


class PredictResponse(BaseModel):
    risk_score: float
    risk_label: str
    shap_values: dict[str, float]
    top_risk_factor: str
    recommendation: str
    probability: float
    label: str


class BulkPredictResponse(BaseModel):
    items: list[PredictStudentResponse]


class KPIResponse(BaseModel):
    total_students: int
    average_attendance: float
    average_marks: float
    high_risk_students: int
    medium_risk_students: int
    low_risk_students: int


class AuditLogRead(BaseModel):
    id: int
    action: str
    details: str
    created_at: datetime

    model_config = {"from_attributes": True}
