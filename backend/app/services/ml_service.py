from pathlib import Path

import joblib
from backend.app.core.config import settings
from ml.explainability import explain_prediction


def _model_path() -> Path:
    return Path(settings.model_path)


def predict_risk(attendance_pct: float, avg_marks: float, assignment_completion_rate: float, study_hours_score: float) -> tuple[float, str, dict[str, float], str, str]:
    model_file = _model_path()

    feature_values = [attendance_pct, avg_marks, assignment_completion_rate, study_hours_score]
    probability = 1.0 - ((attendance_pct + avg_marks + assignment_completion_rate + study_hours_score) / 400.0)
    probability = float(max(0.01, min(0.99, probability)))
    shap_map = {
        "attendance_pct": round((100 - attendance_pct) * 0.30, 2),
        "avg_marks": round((100 - avg_marks) * 0.25, 2),
        "assignment_completion_rate": round((100 - assignment_completion_rate) * 0.25, 2),
        "study_hours_score": round((100 - study_hours_score) * 0.20, 2),
    }
    top_risk_factor = max(shap_map, key=lambda key: shap_map[key])
    recommendation = f"Focus on improving {top_risk_factor.replace('_', ' ')} to reduce risk."

    if model_file.exists():
        model = joblib.load(model_file)
        probability, shap_map, top_risk_factor, recommendation = explain_prediction(model, feature_values)

    label = "high" if probability >= 0.7 else "medium" if probability >= 0.4 else "low"
    return round(probability, 4), label, shap_map, top_risk_factor, recommendation
