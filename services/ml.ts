export type MlPredictionInput = {
  temperature: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  NDVI: number;
  historical_fire_count: number;
};

export type MlPredictionOutput = {
  risk: number;
  severity: "LOW" | "MED" | "HIGH";
};
