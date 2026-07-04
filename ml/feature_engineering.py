from __future__ import annotations

from typing import Any

import pandas as pd


NUMERIC_COLUMNS = [
    "attendance_pct",
    "study_hours",
    "grades",
    "sleep_hours",
    "avg_marks",
    "assignment_completion_rate",
    "study_hours_score",
]

PARENT_EDUCATION_SCORES = {
    "no schooling": 0.0,
    "primary school": 0.25,
    "high school": 0.5,
    "bachelor's": 0.75,
    "master's": 1.0,
}


def _normalize_text(value: Any) -> str:
    return str(value).strip().lower()


def _binary_part_time_job(series: pd.Series) -> pd.Series:
    normalized = series.astype(str).str.strip().str.lower()
    mapped = normalized.map({"yes": 1.0, "y": 1.0, "true": 1.0, "1": 1.0, "no": 0.0, "n": 0.0, "false": 0.0, "0": 0.0})
    return mapped.fillna(0.0)


def clean_student_features(df: pd.DataFrame) -> pd.DataFrame:
    cleaned = df.drop_duplicates().copy()

    if "grades" not in cleaned.columns and "avg_marks" in cleaned.columns:
        cleaned["grades"] = cleaned["avg_marks"]
    if "avg_marks" not in cleaned.columns and "grades" in cleaned.columns:
        cleaned["avg_marks"] = cleaned["grades"]
    if "study_hours" not in cleaned.columns and "study_hours_score" in cleaned.columns:
        cleaned["study_hours"] = cleaned["study_hours_score"] / 10.0
    if "study_hours_score" not in cleaned.columns and "study_hours" in cleaned.columns:
        cleaned["study_hours_score"] = cleaned["study_hours"] * 10.0
    if "assignment_completion_rate" not in cleaned.columns:
        base_assignment_completion = 0.55 * cleaned.get("attendance_pct", 0) + 0.45 * (cleaned.get("study_hours", 0) * 8)
        cleaned["assignment_completion_rate"] = base_assignment_completion

    for col in NUMERIC_COLUMNS:
        if col not in cleaned.columns:
            cleaned[col] = 0.0
        cleaned[col] = pd.to_numeric(cleaned[col], errors="coerce")
        cleaned[col] = cleaned[col].fillna(cleaned[col].median())
        cleaned[col] = cleaned[col].clip(lower=0, upper=100)

    if "part_time_job" not in cleaned.columns:
        cleaned["part_time_job"] = "No"
    if "parent_education" not in cleaned.columns:
        cleaned["parent_education"] = "High School"
    return cleaned


def add_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    engineered = df.copy()

    study_hours = engineered["study_hours"].replace(0, 0.1)
    part_time_flag = _binary_part_time_job(engineered["part_time_job"])
    parent_scores = (
        engineered["parent_education"]
        .map(lambda value: PARENT_EDUCATION_SCORES.get(_normalize_text(value), 0.5))
        .astype(float)
    )

    sleep_alignment = (1 - (engineered["sleep_hours"] - 7.5).abs() / 7.5).clip(lower=0, upper=1)
    study_norm = (engineered["study_hours"] / 12).clip(lower=0, upper=1)

    engagement_score = (
        0.30 * (engineered["attendance_pct"] / 100)
        + 0.30 * (engineered["grades"] / 100)
        + 0.20 * study_norm
        + 0.10 * sleep_alignment
        + 0.05 * parent_scores
        + 0.05 * (1 - part_time_flag)
    )

    engineered["engagement_score"] = (engagement_score * 100).round(2)
    engineered["sleep_study_ratio"] = (engineered["sleep_hours"] / study_hours).replace([pd.NA, pd.NaT, float("inf")], 0).fillna(0).round(2)

    # Preserve legacy aliases used by the existing application code.
    engineered["engagement_index"] = engineered["engagement_score"]
    engineered["performance_gap"] = (engineered["grades"] - engineered["attendance_pct"]).round(2)
    return engineered


def run_feature_pipeline(df: pd.DataFrame) -> pd.DataFrame:
    return add_engineered_features(clean_student_features(df))
