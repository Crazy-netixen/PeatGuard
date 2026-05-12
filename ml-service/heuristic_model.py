class HeuristicPeatRiskModel:
    """Small importable fallback model; train.py replaces this with XGBoost."""

    def predict(self, frame):
        scores = []
        for _, row in frame.iterrows():
            heat = max(0.0, min(1.0, (row["temperature"] - 26.0) / 12.0))
            dryness = max(0.0, min(1.0, (80.0 - row["humidity"]) / 55.0))
            rainfall_gap = max(0.0, min(1.0, (5.0 - row["rainfall"]) / 5.0))
            wind = max(0.0, min(1.0, row["wind_speed"] / 12.0))
            vegetation_stress = max(0.0, min(1.0, (0.75 - row["NDVI"]) / 0.6))
            history = max(0.0, min(1.0, row["historical_fire_count"] / 12.0))
            score = 0.2 * heat + 0.22 * dryness + 0.16 * rainfall_gap + 0.14 * wind + 0.13 * vegetation_stress + 0.15 * history
            scores.append(score)
        return scores
