"use client";

import { useQuery } from "convex/react";
import { Bell, Filter } from "lucide-react";
import { useMemo, useState } from "react";

import { api } from "@/convex/_generated/api";
import { formatRelativeTime, severityClass } from "@/lib/utils";
import type { Alert, Severity } from "@/types/domain";

const filters = ["ALL", "HIGH", "MED", "LOW"] as const;

export function AlertsPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("ALL");
  const alerts = (useQuery(api.alerts.listActive, { limit: 50 }) as Alert[] | undefined) ?? [];

  const filtered = useMemo(() => {
    if (filter === "ALL") return alerts;
    return alerts.filter((alert) => normalize(alert.severity) === filter);
  }, [alerts, filter]);

  return (
    <div className="space-y-5" style={{ animation: "fade-in 0.3s ease" }}>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-[0.06em] text-slate-100">Alert Center</h1>
          <div className="mt-1 font-mono text-xs text-slate-500">
            {alerts.length} active alerts · {alerts.filter((alert) => normalize(alert.severity) === "HIGH").length} critical
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-500" />
          {filters.map((item) => (
            <button key={item} className={`btn ${filter === item ? "border-emerald-400/40 text-emerald-300" : ""}`} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card flex min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center">
          <Bell className="text-emerald-300" size={28} />
          <div className="font-display text-lg font-semibold uppercase tracking-[0.06em] text-slate-100">No alerts in this channel</div>
          <p className="max-w-md text-sm text-slate-500">Convex will stream new alerts here as soon as risk predictions exceed the configured threshold.</p>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((alert) => (
            <article
              key={alert._id ?? `${alert.region}-${alert.timestamp}`}
              className={`card p-4 ${normalize(alert.severity) === "HIGH" ? "pulse-alert border-red-400/25" : ""}`}
            >
              <div className="mb-3 flex items-center gap-3">
                <span className={`badge ${severityClass(alert.severity)}`}>{alert.severity}</span>
                <div className="flex-1">
                  <div className="font-display text-base font-semibold tracking-[0.04em] text-slate-100">{alert.region}</div>
                  <div className="font-mono text-[10px] text-slate-500">{formatRelativeTime(alert.timestamp)}</div>
                </div>
              </div>
              <p className="text-sm leading-6 text-slate-400">{alert.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn">View on Map</button>
                <button className="btn">Dispatch Team</button>
                {normalize(alert.severity) === "HIGH" && <button className="btn btn-primary">Escalate</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function normalize(severity: Severity) {
  if (severity === "CRITICAL") return "HIGH";
  if (severity === "MEDIUM") return "MED";
  return severity;
}
