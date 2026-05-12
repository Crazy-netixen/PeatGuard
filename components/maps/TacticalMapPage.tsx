"use client";

import { useQuery } from "convex/react";
import { useState } from "react";

import { api } from "@/convex/_generated/api";
import { RiskMap } from "@/components/maps/RiskMap";
import { useGeolocation } from "@/hooks/useGeolocation";
import { REGIONS } from "@/lib/constants";
import type { Hotspot, Prediction } from "@/types/domain";

const fallbackHotspots: Hotspot[] = [
  { lat: 1.75, lon: 110.12, brightness: 342, confidence: 87, timestamp: Date.now() },
  { lat: 1.21, lon: 111.03, brightness: 326, confidence: 71, timestamp: Date.now() - 600000 },
  { lat: 0.92, lon: 109.74, brightness: 318, confidence: 62, timestamp: Date.now() - 1400000 }
];

export function TacticalMapPage() {
  const [region, setRegion] = useState("Borneo North");
  const settings = useQuery(api.settings.getMine);
  const hotspots = useQuery(api.hotspots.listRecent, { limit: 200 }) as Hotspot[] | undefined;
  const predictions = useQuery(api.predictions.listLatest, { limit: 8 }) as Prediction[] | undefined;
  const { location } = useGeolocation(settings?.liveLocation ?? true);

  return (
    <div className="space-y-4" style={{ animation: "fade-in 0.3s ease" }}>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-[0.06em] text-slate-100">Tactical Risk Map</h1>
          <div className="mt-1 font-mono text-xs text-slate-500">Mapbox GL · FIRMS hotspots · ML risk overlays · {region}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((item) => (
            <button key={item.id} className="btn" onClick={() => setRegion(item.name)}>
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <RiskMap
        height="calc(100vh - 168px)"
        hotspots={hotspots?.length ? hotspots : fallbackHotspots}
        predictions={predictions ?? []}
        userLocation={location}
        onRegionSelect={setRegion}
      />
    </div>
  );
}
