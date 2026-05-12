from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from predict import PredictionRequest, PredictionResponse, predict_risk

app = FastAPI(title="PeatGuard ML Service", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/predict", response_model=PredictionResponse)
async def predict(payload: PredictionRequest) -> PredictionResponse:
    return predict_risk(payload)
