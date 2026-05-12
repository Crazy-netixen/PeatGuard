from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from xgboost import XGBRegressor

FEATURES = ["temperature", "humidity", "rainfall", "wind_speed", "NDVI", "historical_fire_count"]
ROOT = Path(__file__).parent
DATA_PATH = ROOT / "sample_data.csv"
MODEL_PATH = ROOT / "model.pkl"


def train_model() -> float:
    data = pd.read_csv(DATA_PATH)
    x = data[FEATURES]
    y = data["fire_probability"]

    x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.25, random_state=42)
    model = XGBRegressor(
        n_estimators=80,
        max_depth=3,
        learning_rate=0.08,
        subsample=0.9,
        colsample_bytree=0.9,
        objective="reg:squarederror",
        random_state=42
    )
    model.fit(x_train, y_train)
    predictions = model.predict(x_test)
    mae = mean_absolute_error(y_test, predictions)
    joblib.dump(model, MODEL_PATH)
    return float(mae)


if __name__ == "__main__":
    error = train_model()
    print(f"trained {MODEL_PATH} mae={error:.4f}")
