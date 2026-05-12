"use client";

import { useMutation, useQuery } from "convex/react";
import { AlertTriangle, CloudRain, Droplets, Flame, LocateFixed, Thermometer, Wind } from "lucide-react";
import { motion } from "framer-motion";

import { api } from "@/convex/_generated/api";
import { AlertFeedCompact } from "@/components/alerts/AlertFeedCompact";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { RiskTrendChart } from "@/components/dashboard/RiskTrendChart";
import { RiskMap } from "@/components/maps/RiskMap";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGeolocation } from "@/hooks/useGeolocation";
import { formatRelativeTime } from "@/lib/utils";
import type { Alert, Hotspot, Prediction, WeatherData } from "@/types/domain";

const fallbackWeather: WeatherData = {
  region: "Borneo North",
  temp: 33.4,
  humidity: 42,
  rainfall: 0.8,
  wind: 18.2,
  timestamp: Date.now()
};

const fallbackPrediction: Prediction = {
  region: "Borneo North",
  risk: 0.74,
  severity: "MED",
  timestamp: Date.now()
};

const fallbackHotspots: Hotspot[] = [
  { lat: 1.75, lon: 110.12, brightness: 342, confidence: 87, timestamp: Date.now() },
  { lat: 1.21, lon: 111.03, brightness: 326, confidence: 71, timestamp: Date.now() - 600000 },
  { lat: 0.92, lon: 109.74, brightness: 318, confidence: 62, timestamp: Date.now() - 1400000 }
];

export function OperationalDashboard() {
  const weather = (useQuery(api.weather.latest, { region: "Borneo North" }) as WeatherData | null | undefined) ?? fallbackWeather;
  const predictions = useQuery(api.predictions.listLatest, { limit: 8 }) as Prediction[] | undefined;
  const latestPrediction = predictions?.[0] ?? fallbackPrediction;
  const hotspots = useQuery(api.hotspots.listRecent, { limit: 80 }) as Hotspot[] | undefined;
  const alerts = useQuery(api.alerts.listActive, { limit: 8 }) as Alert[] | undefined;
  const settings = useQuery(api.settings.getMine);
  const updateSettings = useMutation(api.settings.updateMine);
  const { location, loading, error, requestLocation } = useGeolocation(settings?.liveLocation ?? true);

  const activeHotspots = hotspots?.length ? hotspots : fallbackHotspots;
  const severity = latestPrediction.severity.toUpperCase();

  return (
    <div className="space-y-5" style={{ animation: "fade-in 0.3s ease" }}>
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-300">
            <span className="live-dot" />
            Operational feed active
          </div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-[0.06em] text-slate-100">PeatGuard Command</h1>
          <div className="mt-1 font-mono text-xs text-slate-500">Satellite hotspots · weather telemetry · ML prediction · field location</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => updateSettings({ liveLocation: !(settings?.liveLocation ?? true) })}
          >
            <LocateFixed size={14} />
            Live location {(settings?.liveLocation ?? true) ? "ON" : "OFF"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => void requestLocation()} disabled={loading}>
            Center operator
          </Button>
        </div>
      </div>

      {error && <div className="rounded-lg border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{error}</div>}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Fire risk" value={`${Math.round(latestPrediction.risk * 100)}%`} detail={`${severity} · ${formatRelativeTime(latestPrediction.timestamp)}`} icon={AlertTriangle} tone={latestPrediction.risk > 0.75 ? "red" : "amber"} />
        <MetricCard label="Hotspots" value={String(activeHotspots.length)} detail="NASA FIRMS active detections" icon={Flame} tone="red" />
        <MetricCard label="Temperature" value={`${weather.temp.toFixed(1)}°C`} detail={weather.region} icon={Thermometer} tone="amber" />
        <MetricCard label="Humidity" value={`${Math.round(weather.humidity)}%`} detail={`${weather.rainfall.toFixed(1)} mm rainfall`} icon={Droplets} tone="cyan" />
        <MetricCard label="Wind" value={`${weather.wind.toFixed(1)} m/s`} detail="OpenWeather field estimate" icon={Wind} tone="emerald" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_420px]">
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-[#1e2a30] px-4 py-3">
            <div>
              <div className="font-display text-base font-semibold uppercase tracking-[0.06em] text-slate-100">Regional Fire Intelligence</div>
              <div className="font-mono text-[10px] text-slate-500">Heatmap, active fire markers, and prediction overlay</div>
            </div>
            <span className="badge badge-info">MAPBOX</span>
          </div>
          {process.env.NEXT_PUBLIC_MAPBOX_TOKEN ? (
            <RiskMap hotspots={activeHotspots} predictions={predictions ?? [latestPrediction]} userLocation={location} height={480} />
          ) : (
            <div className="p-4">
              <Skeleton className="h-[448px] rounded-xl" />
              <div className="mt-3 font-mono text-xs text-slate-500">Set NEXT_PUBLIC_MAPBOX_TOKEN to render the tactical map.</div>
            </div>
          )}
        </motion.section>

        <div className="space-y-5">
          <section className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="font-display text-base font-semibold uppercase tracking-[0.06em] text-slate-100">Risk Trend</div>
                <div className="font-mono text-[10px] text-slate-500">Realtime Convex subscription</div>
              </div>
              <CloudRain size={18} className="text-cyan-300" />
            </div>
            <RiskTrendChart />
          </section>

          <AlertFeedCompact alerts={alerts ?? []} />
        </div>
      </div>
    </div>
  );
}
