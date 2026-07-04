from __future__ import annotations

from pathlib import Path
import json

import pandas as pd


def load_week1_data() -> pd.DataFrame:
    base = Path(__file__).resolve().parents[2]
    raw_path = base / "data" / "raw" / "student_data.csv"
    if not raw_path.exists():
        raise FileNotFoundError(
            f"Missing Week 1 dataset at {raw_path}. Run scripts/generate_student_dataset.py first."
        )
    return pd.read_csv(raw_path)


def prepare_pycaret_frame(df: pd.DataFrame) -> pd.DataFrame:
    prepared = df.copy()
    prepared["risk_binary"] = prepared["risk_label"].map({"at_risk": 1, "on_track": 0})
    prepared = prepared.drop(columns=["student_id", "student_name"], errors="ignore")
    return prepared


def run_pycaret_comparison(df: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, object]]:
    from pycaret.classification import compare_models, create_model, tune_model, finalize_model, setup, pull, save_model

    experiment = setup(
        data=df,
        target="risk_binary",
        session_id=42,
        normalize=True,
        fix_imbalance=True,
        remove_multicollinearity=True,
        multicollinearity_threshold=0.95,
        log_experiment=False,
        verbose=False,
    )

    comparison_table = pull().copy()
    best_model = compare_models(sort="AUC")
    xgb_model = create_model("xgboost")
    tuned_model = tune_model(xgb_model, optimize="AUC")
    final_model = finalize_model(tuned_model)

    base = Path(__file__).resolve().parents[2]
    reports_dir = base / "ml" / "reports"
    models_dir = base / "ml" / "models"
    reports_dir.mkdir(parents=True, exist_ok=True)
    models_dir.mkdir(parents=True, exist_ok=True)

    comparison_csv = reports_dir / "pycaret_model_comparison.csv"
    comparison_table.to_csv(comparison_csv, index=False)

    save_model(final_model, str(models_dir / "pycaret_risk_model"))

    artifacts = {
        "best_model": str(type(best_model).__name__),
        "xgboost_model": str(type(xgb_model).__name__),
        "tuned_model": str(type(tuned_model).__name__),
        "final_model": str(type(final_model).__name__),
        "comparison_csv": str(comparison_csv),
    }
    return comparison_table, artifacts


def run_fallback_comparison(df: pd.DataFrame) -> pd.DataFrame:
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
    from sklearn.model_selection import train_test_split
    from xgboost import XGBClassifier

    features = [
        "attendance_pct",
        "study_hours",
        "grades",
        "sleep_hours",
    ]
    target = "risk_binary"

    train_x, test_x, train_y, test_y = train_test_split(
        df[features],
        df[target],
        test_size=0.2,
        random_state=42,
        stratify=df[target],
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

    rows = []
    for name, model in candidates.items():
        model.fit(train_x, train_y)
        preds = model.predict(test_x)
        proba = model.predict_proba(test_x)[:, 1]
        rows.append(
            {
                "model": name,
                "accuracy": round(accuracy_score(test_y, preds), 4),
                "precision": round(precision_score(test_y, preds), 4),
                "recall": round(recall_score(test_y, preds), 4),
                "f1": round(f1_score(test_y, preds), 4),
                "roc_auc": round(roc_auc_score(test_y, proba), 4),
            }
        )

    comparison = pd.DataFrame(rows).sort_values("roc_auc", ascending=False)
    base = Path(__file__).resolve().parents[2]
    reports_dir = base / "ml" / "reports"
    reports_dir.mkdir(parents=True, exist_ok=True)
    comparison.to_csv(reports_dir / "pycaret_model_comparison.csv", index=False)
    return comparison


def main() -> None:
    data = prepare_pycaret_frame(load_week1_data())

    try:
        comparison, artifacts = run_pycaret_comparison(data)
        print("PyCaret workflow completed.")
        print(json.dumps(artifacts, indent=2))
        print(comparison.head().to_string(index=False))
    except ModuleNotFoundError:
        comparison = run_fallback_comparison(data)
        print("PyCaret is not installed yet. Saved fallback comparison instead.")
        print(comparison.to_string(index=False))


if __name__ == "__main__":
    main()
