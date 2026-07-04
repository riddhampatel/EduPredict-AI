from pathlib import Path
import sys

import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.append(str(PROJECT_ROOT))

from ml.feature_engineering import run_feature_pipeline


RAW_FILE = "student_data.csv"
PROCESSED_FILE = "students_processed.csv"


def main() -> None:
    base = Path(__file__).resolve().parents[2]
    raw_path = base / "data" / "raw" / RAW_FILE
    processed_path = base / "data" / "processed" / PROCESSED_FILE

    if not raw_path.exists():
        raise FileNotFoundError(
            f"Expected raw dataset at {raw_path}. Run scripts/generate_student_dataset.py first."
        )

    df = pd.read_csv(raw_path)
    df = run_feature_pipeline(df)

    processed_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(processed_path, index=False)
    print(f"Saved cleaned data to {processed_path}")


if __name__ == "__main__":
    main()
