from __future__ import annotations

from pathlib import Path
from typing import Iterable

import joblib
import numpy as np
import pandas as pd
import shap


FEATURE_NAMES = [
    "attendance_pct",
    "avg_marks",
    "assignment_completion_rate",
    "study_hours_score",
]


def load_model(model_path: str | Path):
    return joblib.load(Path(model_path))


def build_background_frame() -> pd.DataFrame:
    return pd.DataFrame(
        [
            {"attendance_pct": 92, "avg_marks": 88, "assignment_completion_rate": 94, "study_hours_score": 82},
            {"attendance_pct": 76, "avg_marks": 71, "assignment_completion_rate": 78, "study_hours_score": 66},
            {"attendance_pct": 61, "avg_marks": 55, "assignment_completion_rate": 50, "study_hours_score": 44},
            {"attendance_pct": 48, "avg_marks": 43, "assignment_completion_rate": 39, "study_hours_score": 30},
        ]
    )


def _to_probability(model, x: np.ndarray) -> float:
    if hasattr(model, "predict_proba"):
        return float(model.predict_proba(x)[0][1])
    prediction = float(model.predict(x)[0])
    return float(np.clip(prediction, 0.0, 1.0))


def _manual_shap_map(features: np.ndarray) -> dict[str, float]:
    weights = np.array([0.30, 0.25, 0.25, 0.20])
    baseline = np.array([75.0, 70.0, 72.0, 65.0])
    contributions = (baseline - features[0]) / 100.0 * weights * 100
    return {feature: round(float(value), 3) for feature, value in zip(FEATURE_NAMES, contributions, strict=True)}


def explain_prediction(model, features: Iterable[float]) -> tuple[float, dict[str, float], str, str]:
    x = np.array([list(features)], dtype=float)
    probability = _to_probability(model, x)

    shap_map: dict[str, float]
    top_risk_factor = ""
    recommendation = ""

    try:
        background = build_background_frame()
        explainer = shap.Explainer(model, background)
        explanation = explainer(pd.DataFrame(x, columns=FEATURE_NAMES))

        values = explanation.values
        if isinstance(values, list):
            values = values[0]
        values = np.asarray(values).reshape(-1)
        shap_map = {feature: round(float(value), 4) for feature, value in zip(FEATURE_NAMES, values, strict=True)}
    except Exception:
        shap_map = _manual_shap_map(x)

    positive = {feature: value for feature, value in shap_map.items() if value > 0}
    top_risk_factor = max(positive, key=positive.get) if positive else max(shap_map, key=lambda key: abs(shap_map[key]))

    if top_risk_factor == "attendance_pct":
        recommendation = "Improve attendance with consistent class participation and attendance tracking."
    elif top_risk_factor == "avg_marks":
        recommendation = "Focus on revision, practice tests, and concept clarity to lift grades."
    elif top_risk_factor == "assignment_completion_rate":
        recommendation = "Raise assignment completion with weekly deadlines and reminder checkpoints."
    else:
        recommendation = "Increase study consistency and build a daily study routine."

    return probability, shap_map, top_risk_factor, recommendation


def summarize_global_shap(model, frame: pd.DataFrame) -> pd.DataFrame:
    background = frame[FEATURE_NAMES].sample(min(len(frame), 128), random_state=42) if len(frame) else build_background_frame()
    explainer = shap.Explainer(model, background)
    explanation = explainer(frame[FEATURE_NAMES])
    values = np.asarray(explanation.values)
    if values.ndim == 3:
        values = values[0]
    summary = pd.DataFrame(
        {
            "feature": FEATURE_NAMES,
            "mean_abs_shap": np.abs(values).mean(axis=0),
        }
    ).sort_values("mean_abs_shap", ascending=False)
    return summary
