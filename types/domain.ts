export type Severity = "LOW" | "MED" | "MEDIUM" | "HIGH" | "CRITICAL";

export type GeoPoint = {
  lat: number;
  lon: number;
};

export type Hotspot = GeoPoint & {
  _id?: string;
  brightness: number;
  confidence: number;
  timestamp: number;
};

export type WeatherData = {
  region: string;
  temp: number;
  humidity: number;
  rainfall: number;
  wind: number;
  timestamp: number;
};

export type Prediction = {
  region: string;
  risk: number;
  severity: Severity;
  timestamp: number;
};

export type Alert = {
  _id?: string;
  region: string;
  severity: Severity;
  message: string;
  timestamp: number;
};

export type VideoFeed = {
  _id?: string;
  name: string;
  streamUrl: string;
  status: "live" | "standby" | "offline";
};

export type UserSettings = {
  alertsEnabled: boolean;
  alertThreshold: number;
  liveLocation: boolean;
  theme: "dark" | "system";
};
