"use client";

import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "emerald" | "cyan" | "amber" | "red";
};

const toneMap = {
  emerald: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
  cyan: "text-cyan-300 bg-cyan-400/10 border-cyan-400/20",
  amber: "text-amber-300 bg-amber-400/10 border-amber-400/20",
  red: "text-red-300 bg-red-400/10 border-red-400/20"
};

export function MetricCard({ label, value, detail, icon: Icon, tone = "emerald" }: MetricCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-[#1e2a30] bg-[#141a1e] p-4 transition hover:-translate-y-0.5 hover:border-[#253035]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent opacity-0 transition group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
          <div className="mt-2 font-display text-3xl font-bold tracking-[0.04em] text-slate-100">{value}</div>
          <div className="mt-1 text-xs text-slate-500">{detail}</div>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg border ${toneMap[tone]}`}>
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}
