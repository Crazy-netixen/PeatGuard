from pathlib import Path
from typing import Literal

import joblib
import pandas as pd
from pydantic import BaseModel, Field

MODEL_PATH = Path(__file__).with_name("model.pkl")
FEATURES = ["temperature", "humidity", "rainfall", "wind_speed", "NDVI", "historical_fire_count"]


class PredictionRequest(BaseModel):
    temperature: float = Field(..., ge=-20, le=60)
    humidity: float = Field(..., ge=0, le=100)
    rainfall: float = Field(..., ge=0)
    wind_speed: float = Field(..., ge=0)
    NDVI: float = Field(..., ge=-1, le=1)
    historical_fire_count: int = Field(..., ge=0)


class PredictionResponse(BaseModel):
    risk: float
    severity: Literal["LOW", "MED", "HIGH"]


def load_model():
    if not MODEL_PATH.exists():
        from train import train_model

        train_model()
    return joblib.load(MODEL_PATH)


def severity_from_risk(risk: float) -> Literal["LOW", "MED", "HIGH"]:
    if risk >= 0.75:
        return "HIGH"
    if risk >= 0.45:
        return "MED"
    return "LOW"


def predict_risk(payload: PredictionRequest) -> PredictionResponse:
    model = load_model()
    frame = pd.DataFrame([{feature: getattr(payload, feature) for feature in FEATURES}])
    risk = float(model.predict(frame)[0])
    risk = max(0.0, min(1.0, risk))
    return PredictionResponse(risk=round(risk, 4), severity=severity_from_risk(risk))
