import type { WeatherData } from "@/types/domain";

export type OpenWeatherSnapshot = Pick<WeatherData, "temp" | "humidity" | "rainfall" | "wind">;

export function normalizeOpenWeather(data: unknown): OpenWeatherSnapshot {
  const source = data as {
    main?: { temp?: number; humidity?: number };
    rain?: { "1h"?: number; "3h"?: number };
    wind?: { speed?: number };
  };

  return {
    temp: Number(source.main?.temp ?? 0),
    humidity: Number(source.main?.humidity ?? 0),
    rainfall: Number(source.rain?.["1h"] ?? source.rain?.["3h"] ?? 0),
    wind: Number(source.wind?.speed ?? 0)
  };
}
