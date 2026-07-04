from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier


FEATURES = [
    "attendance_pct",
    "avg_marks",
    "assignment_completion_rate",
    "study_hours_score",
]
TARGET = "high_risk"


def build_synthetic_dataset(rows: int = 1000) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    data = pd.DataFrame(
        {
            "attendance_pct": rng.uniform(40, 100, rows),
            "avg_marks": rng.uniform(35, 100, rows),
            "assignment_completion_rate": rng.uniform(30, 100, rows),
            "study_hours_score": rng.uniform(20, 100, rows),
        }
    )
    risk_score = (
        0.35 * (100 - data["attendance_pct"])
        + 0.30 * (100 - data["avg_marks"])
        + 0.20 * (100 - data["assignment_completion_rate"])
        + 0.15 * (100 - data["study_hours_score"])
    )
    data[TARGET] = (risk_score > 37).astype(int)
    return data


def evaluate(name: str, model, x_test: pd.DataFrame, y_test: pd.Series) -> dict[str, float]:
    preds = model.predict(x_test)
    proba = model.predict_proba(x_test)[:, 1]
    return {
        "model": name,
        "accuracy": round(accuracy_score(y_test, preds), 4),
        "precision": round(precision_score(y_test, preds), 4),
        "recall": round(recall_score(y_test, preds), 4),
        "f1": round(f1_score(y_test, preds), 4),
        "roc_auc": round(roc_auc_score(y_test, proba), 4),
    }


def main() -> None:
    base = Path(__file__).resolve().parents[2]
    models_dir = base / "ml" / "models"
    reports_dir = base / "ml" / "reports"
    models_dir.mkdir(parents=True, exist_ok=True)
    reports_dir.mkdir(parents=True, exist_ok=True)

    data = build_synthetic_dataset()

    x_train, x_test, y_train, y_test = train_test_split(
        data[FEATURES], data[TARGET], test_size=0.2, random_state=42, stratify=data[TARGET]
    )

    candidates = {
        "logistic_regression": LogisticRegression(max_iter=500),
        "random_forest": RandomForestClassifier(n_estimators=250, random_state=42),
        "xgboost": XGBClassifier(
            n_estimators=250,
            max_depth=5,
            learning_rate=0.05,
            objective="binary:logistic",
            eval_metric="logloss",
            random_state=42,
        ),
    }

    metrics = []
    best_model_name = ""
    best_model = None
    best_auc = -1.0

    for name, model in candidates.items():
        model.fit(x_train, y_train)
        report = evaluate(name, model, x_test, y_test)
        metrics.append(report)
        if report["roc_auc"] > best_auc:
            best_auc = report["roc_auc"]
            best_model_name = name
            best_model = model

    if best_model is None:
        raise RuntimeError("No model trained")

    model_path = models_dir / "risk_model.joblib"
    joblib.dump(best_model, model_path)

    metrics_df = pd.DataFrame(metrics).sort_values("roc_auc", ascending=False)
    metrics_df.to_csv(reports_dir / "model_benchmark.csv", index=False)

    print(f"Saved best model: {best_model_name} to {model_path}")
    print(metrics_df.to_string(index=False))


if __name__ == "__main__":
    main()
