# PeatGuard ML Service

FastAPI service for the MVP fire-risk model.

```bash
cd ml-service
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
python train.py
uvicorn main:app --reload --port 8000
```

`train.py` writes `model.pkl` from `sample_data.csv`. The API also trains on first prediction if the model artifact is missing.
