from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd


PARENT_EDUCATION_LEVELS = ["No Schooling", "Primary School", "High School", "Bachelor's", "Master's"]


def generate_student_dataset(rows: int = 1200, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    attendance = rng.normal(76, 12, rows).clip(35, 100)
    study_hours = rng.gamma(shape=2.2, scale=1.8, size=rows).clip(0.5, 14)
    sleep_hours = rng.normal(7.1, 1.1, rows).clip(4.0, 10.0)
    part_time_job = rng.choice(["Yes", "No"], size=rows, p=[0.34, 0.66])
    parent_education = rng.choice(
        PARENT_EDUCATION_LEVELS,
        size=rows,
        p=[0.10, 0.15, 0.35, 0.25, 0.15],
    )

    base_grades = (
        42
        + 0.36 * attendance
        + 1.45 * study_hours
        + 1.2 * sleep_hours
        - np.where(part_time_job == "Yes", 3.5, 0.0)
        + rng.normal(0, 6, rows)
    )
    grades = base_grades.clip(40, 100)

    student_ids = [f"STD{i:04d}" for i in range(1, rows + 1)]
    student_names = [f"Student {i:04d}" for i in range(1, rows + 1)]

    df = pd.DataFrame(
        {
            "student_id": student_ids,
            "student_name": student_names,
            "attendance_pct": attendance.round(1),
            "study_hours": study_hours.round(1),
            "grades": grades.round(1),
            "sleep_hours": sleep_hours.round(1),
            "part_time_job": part_time_job,
            "parent_education": parent_education,
        }
    )

    parent_support = pd.Series(parent_education).map(
        {
            "No Schooling": 0.00,
            "Primary School": 0.25,
            "High School": 0.50,
            "Bachelor's": 0.75,
            "Master's": 1.00,
        }
    ).to_numpy()
    part_time_flag = (part_time_job == "Yes").astype(float)

    risk_score = (
        0.34 * (100 - df["attendance_pct"]) / 100
        + 0.34 * (100 - df["grades"]) / 100
        + 0.12 * np.clip(6 - df["study_hours"], 0, None) / 6
        + 0.10 * np.clip(7 - df["sleep_hours"], 0, None) / 7
        + 0.05 * part_time_flag
        + 0.05 * (1 - parent_support)
        + rng.normal(0, 0.02, rows)
    )

    threshold = np.quantile(risk_score, 0.72)
    df["risk_label"] = np.where(risk_score >= threshold, "at_risk", "on_track")
    return df


def main() -> None:
    project_root = Path(__file__).resolve().parents[1]
    raw_dir = project_root / "data" / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)

    dataset = generate_student_dataset()
    output_path = raw_dir / "student_data.csv"
    dataset.to_csv(output_path, index=False)
    print(f"Saved {len(dataset)} rows to {output_path}")
    print(dataset["risk_label"].value_counts(normalize=True).round(3).to_string())


if __name__ == "__main__":
    main()
