"use client";

import { AlertTriangle } from "lucide-react";

import { formatRelativeTime, severityClass } from "@/lib/utils";
import type { Alert } from "@/types/domain";

const fallbackAlerts: Alert[] = [
  {
    region: "Borneo North",
    severity: "HIGH",
    message: "Risk probability exceeded threshold near active hotspot cluster.",
    timestamp: Date.now() - 220000
  },
  {
    region: "Central Kalimantan",
    severity: "MED",
    message: "Humidity decline and wind increase detected in peat corridor.",
    timestamp: Date.now() - 680000
  }
];

export function AlertFeedCompact({ alerts }: { alerts: Alert[] }) {
  const items = alerts.length ? alerts : fallbackAlerts;

  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="font-display text-base font-semibold uppercase tracking-[0.06em] text-slate-100">Live Alert Feed</div>
          <div className="font-mono text-[10px] text-slate-500">{items.length} active alerts</div>
        </div>
        <AlertTriangle size={18} className="text-amber-300" />
      </div>
      <div className="space-y-2">
        {items.map((alert, index) => (
          <div
            key={alert._id ?? `${alert.region}-${index}`}
            className={`rounded-lg border border-[#1e2a30] bg-[#111518] p-3 ${alert.severity === "HIGH" || alert.severity === "CRITICAL" ? "pulse-alert border-red-400/25" : ""}`}
          >
            <div className="mb-2 flex items-center gap-2">
              <span className={`badge ${severityClass(alert.severity)}`}>{alert.severity}</span>
              <div className="flex-1 font-display text-sm font-semibold tracking-[0.04em] text-slate-100">{alert.region}</div>
              <div className="font-mono text-[10px] text-slate-500">{formatRelativeTime(alert.timestamp)}</div>
            </div>
            <p className="text-xs leading-5 text-slate-400">{alert.message}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
