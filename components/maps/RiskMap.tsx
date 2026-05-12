"use client";

import "mapbox-gl/dist/mapbox-gl.css";

import Map, { Layer, Marker, NavigationControl, Popup, Source, type MapMouseEvent } from "react-map-gl/mapbox";
import { Crosshair, Flame, Layers, LocateFixed } from "lucide-react";
import { useMemo, useState } from "react";

import { DEFAULT_REGION } from "@/lib/constants";
import type { GeoPoint, Hotspot, Prediction } from "@/types/domain";

type RiskMapProps = {
  hotspots: Hotspot[];
  predictions: Prediction[];
  userLocation?: GeoPoint | null;
  height?: number | string;
  onRegionSelect?: (region: string) => void;
};

type ActiveHotspot = Hotspot & { id: string };

export function RiskMap({ hotspots, predictions, userLocation, height = 420, onRegionSelect }: RiskMapProps) {
  const [showHeat, setShowHeat] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [showPredictions, setShowPredictions] = useState(true);
  const [active, setActive] = useState<ActiveHotspot | null>(null);

  const heatGeoJson = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: hotspots.map((hotspot, index) => ({
        type: "Feature" as const,
        properties: {
          id: hotspot._id ?? String(index),
          brightness: hotspot.brightness,
          confidence: hotspot.confidence
        },
        geometry: {
          type: "Point" as const,
          coordinates: [hotspot.lon, hotspot.lat]
        }
      }))
    }),
    [hotspots]
  );

  const predictionGeoJson = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: predictions.map((prediction, index) => ({
        type: "Feature" as const,
        properties: {
          region: prediction.region,
          risk: prediction.risk,
          severity: prediction.severity
        },
        geometry: {
          type: "Point" as const,
          coordinates: [
            DEFAULT_REGION.longitude + (index - 1) * 1.25,
            DEFAULT_REGION.latitude + (index % 2 === 0 ? 0.6 : -0.45)
          ]
        }
      }))
    }),
    [predictions]
  );

  const center = userLocation
    ? { latitude: userLocation.lat, longitude: userLocation.lon }
    : { latitude: DEFAULT_REGION.latitude, longitude: DEFAULT_REGION.longitude };

  const handleClick = (event: MapMouseEvent) => {
    const feature = (event as MapMouseEvent & { features?: Array<{ properties?: Record<string, unknown> }> }).features?.[0];
    const region = feature?.properties?.region as string | undefined;
    if (region) onRegionSelect?.(region);
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#1e2a30] bg-[#0d1a1f] scan-effect" style={{ height }}>
      <Map
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        initialViewState={{
          latitude: center.latitude,
          longitude: center.longitude,
          zoom: DEFAULT_REGION.zoom,
          bearing: -8,
          pitch: 35
        }}
        mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
        interactiveLayerIds={["prediction-points"]}
        onClick={handleClick}
        attributionControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="bottom-right" showCompass />

        {showHeat && hotspots.length > 0 && (
          <Source id="hotspot-heat" type="geojson" data={heatGeoJson}>
            <Layer
              id="hotspot-heat-layer"
              type="heatmap"
              paint={{
                "heatmap-weight": ["interpolate", ["linear"], ["get", "confidence"], 0, 0, 100, 1],
                "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 4, 0.8, 10, 2.4],
                "heatmap-color": [
                  "interpolate",
                  ["linear"],
                  ["heatmap-density"],
                  0,
                  "rgba(6,182,212,0)",
                  0.25,
                  "rgba(245,158,11,0.35)",
                  0.65,
                  "rgba(249,115,22,0.55)",
                  1,
                  "rgba(239,68,68,0.72)"
                ],
                "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 4, 22, 10, 48],
                "heatmap-opacity": 0.82
              }}
            />
          </Source>
        )}

        {showPredictions && predictions.length > 0 && (
          <Source id="prediction-source" type="geojson" data={predictionGeoJson}>
            <Layer
              id="prediction-points"
              type="circle"
              paint={{
                "circle-radius": ["interpolate", ["linear"], ["get", "risk"], 0, 12, 1, 42],
                "circle-color": [
                  "case",
                  [">", ["get", "risk"], 0.75],
                  "rgba(239,68,68,0.28)",
                  [">", ["get", "risk"], 0.45],
                  "rgba(245,158,11,0.22)",
                  "rgba(16,185,129,0.18)"
                ],
                "circle-stroke-color": [
                  "case",
                  [">", ["get", "risk"], 0.75],
                  "#ef4444",
                  [">", ["get", "risk"], 0.45],
                  "#f59e0b",
                  "#10b981"
                ],
                "circle-stroke-width": 1.5
              }}
            />
          </Source>
        )}

        {showHotspots &&
          hotspots.map((hotspot, index) => {
            const high = hotspot.confidence >= 75 || hotspot.brightness >= 330;
            return (
              <Marker key={hotspot._id ?? index} latitude={hotspot.lat} longitude={hotspot.lon} anchor="center">
                <button
                  className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                    high ? "border-red-400/60 bg-red-500/25 text-red-300" : "border-amber-400/60 bg-amber-500/20 text-amber-300"
                  } shadow-lg`}
                  onClick={(event) => {
                    event.stopPropagation();
                    setActive({ ...hotspot, id: hotspot._id ?? String(index) });
                  }}
                  aria-label="Open hotspot"
                >
                  <Flame size={15} />
                </button>
              </Marker>
            );
          })}

        {userLocation && (
          <Marker latitude={userLocation.lat} longitude={userLocation.lon} anchor="center">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-300/60 bg-cyan-400/15 text-cyan-200 shadow-[0_0_20px_rgba(6,182,212,0.35)]">
              <LocateFixed size={17} />
            </div>
          </Marker>
        )}

        {active && (
          <Popup latitude={active.lat} longitude={active.lon} closeButton={false} onClose={() => setActive(null)} anchor="top">
            <div className="space-y-1 text-xs">
              <div className="font-display text-sm font-semibold uppercase tracking-wide text-slate-100">Active Fire Hotspot</div>
              <div className="font-mono text-slate-400">Brightness: {Math.round(active.brightness)} K</div>
              <div className="font-mono text-slate-400">Confidence: {Math.round(active.confidence)}%</div>
            </div>
          </Popup>
        )}
      </Map>

      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
        <LayerToggle active={showHeat} label="Heat" onClick={() => setShowHeat((value) => !value)} />
        <LayerToggle active={showHotspots} label="Hotspots" onClick={() => setShowHotspots((value) => !value)} />
        <LayerToggle active={showPredictions} label="Risk" onClick={() => setShowPredictions((value) => !value)} />
      </div>

      <div className="absolute bottom-3 left-3 rounded-md border border-[#1e2a30] bg-[#111518]/90 px-3 py-2 font-mono text-[10px] text-slate-500">
        <div className="flex items-center gap-2 text-cyan-300">
          <Crosshair size={12} />
          {center.latitude.toFixed(4)}°N {center.longitude.toFixed(4)}°E
        </div>
      </div>
    </div>
  );
}

function LayerToggle({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      className={`flex items-center gap-2 rounded-md border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] transition ${
        active ? "border-emerald-400/35 bg-emerald-400/12 text-emerald-300" : "border-[#1e2a30] bg-[#111518]/88 text-slate-500"
      }`}
      onClick={onClick}
    >
      <Layers size={12} />
      {label}
    </button>
  );
}
