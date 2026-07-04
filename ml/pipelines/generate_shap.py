from __future__ import annotations

import json
from pathlib import Path

import joblib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import shap

plt.switch_backend("Agg")

from ml.explainability import FEATURE_NAMES, build_background_frame, summarize_global_shap


def _load_feature_frame(base: Path) -> pd.DataFrame:
    raw_path = base / "data" / "raw" / "student_data.csv"
    if raw_path.exists():
        df = pd.read_csv(raw_path)
        if {"study_hours", "grades", "sleep_hours", "part_time_job", "parent_education"}.issubset(df.columns):
            df = df.copy()
            df["avg_marks"] = df["grades"]
            df["study_hours_score"] = (df["study_hours"] * 10).clip(0, 100)
            df["assignment_completion_rate"] = (0.55 * df["attendance_pct"] + 0.45 * (df["study_hours"] * 8)).clip(0, 100)
            return df

    return pd.DataFrame(
        [
            {"attendance_pct": 70, "avg_marks": 64, "assignment_completion_rate": 68, "study_hours_score": 55},
            {"attendance_pct": 88, "avg_marks": 83, "assignment_completion_rate": 92, "study_hours_score": 76},
            {"attendance_pct": 52, "avg_marks": 49, "assignment_completion_rate": 45, "study_hours_score": 37},
            {"attendance_pct": 64, "avg_marks": 60, "assignment_completion_rate": 58, "study_hours_score": 51},
        ]
    )


def _save_waterfall(shap_values, output_path: Path, title: str) -> None:
    plt.figure(figsize=(10, 6))
    shap.plots.waterfall(shap_values, show=False)
    plt.title(title)
    plt.tight_layout()
    plt.gcf().savefig(output_path, dpi=160, bbox_inches="tight")
    plt.close()


def main() -> None:
    base = Path(__file__).resolve().parents[2]
    model_path = base / "ml" / "models" / "risk_model.joblib"
    reports_dir = base / "ml" / "reports"
    reports_dir.mkdir(parents=True, exist_ok=True)

    if not model_path.exists():
        raise FileNotFoundError("Train model first: ml/models/risk_model.joblib not found")

    model = joblib.load(model_path)
    frame = _load_feature_frame(base)
    feature_frame = frame[FEATURE_NAMES].copy()

    summary = summarize_global_shap(model, feature_frame)
    summary_path = reports_dir / "shap_summary.csv"
    summary.to_csv(summary_path, index=False)

    explainer = shap.Explainer(model, build_background_frame())
    explanation = explainer(feature_frame)

    beeswarm_path = reports_dir / "shap_beeswarm.png"
    bar_path = reports_dir / "shap_bar.png"
    waterfall_path = reports_dir / "shap_waterfall_student_001.png"
    shap_dict_path = reports_dir / "shap_values_by_student.json"

    shap.summary_plot(explanation, feature_frame, show=False)
    plt.tight_layout()
    plt.gcf().savefig(beeswarm_path, dpi=160, bbox_inches="tight")
    plt.close()

    shap.summary_plot(explanation, feature_frame, plot_type="bar", show=False)
    plt.tight_layout()
    plt.gcf().savefig(bar_path, dpi=160, bbox_inches="tight")
    plt.close()

    first_row = explanation[0]
    _save_waterfall(first_row, waterfall_path, "SHAP waterfall for student 001")

    shap_by_student: dict[str, dict[str, float]] = {}
    for idx, row in enumerate(np.asarray(explanation.values)):
        student_key = frame.iloc[idx].get("student_id", f"student_{idx + 1:03d}")
        shap_by_student[str(student_key)] = {feature: round(float(value), 4) for feature, value in zip(FEATURE_NAMES, row, strict=True)}

    shap_dict_path.write_text(json.dumps(shap_by_student, indent=2), encoding="utf-8")

    print(f"Saved SHAP summary to {summary_path}")
    print(f"Saved SHAP beeswarm to {beeswarm_path}")
    print(f"Saved SHAP bar chart to {bar_path}")
    print(f"Saved SHAP waterfall to {waterfall_path}")
    print(f"Saved SHAP JSON to {shap_dict_path}")
    print(summary.to_string(index=False))


if __name__ == "__main__":
    main()
