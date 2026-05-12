"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fallback = [
  { h: "00", risk: 0.32 },
  { h: "03", risk: 0.28 },
  { h: "06", risk: 0.35 },
  { h: "09", risk: 0.55 },
  { h: "12", risk: 0.78 },
  { h: "15", risk: 0.84 },
  { h: "18", risk: 0.71 },
  { h: "Now", risk: 0.74 }
];

export function RiskTrendChart({ data = fallback }: { data?: { h: string; risk: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={190}>
      <AreaChart data={data} margin={{ left: -24, right: 8, top: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="riskGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#1e2a30" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="h" tick={{ fill: "#64748b", fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
        <YAxis
          tickFormatter={(value: number) => `${Math.round(value * 100)}%`}
          tick={{ fill: "#64748b", fontSize: 10, fontFamily: "var(--font-mono)" }}
          domain={[0, 1]}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ stroke: "#10b981", strokeOpacity: 0.25 }}
          contentStyle={{ background: "#141a1e", border: "1px solid #1e2a30", borderRadius: 8, color: "#e2e8f0" }}
          formatter={(value: number) => [`${Math.round(value * 100)}%`, "risk"]}
        />
        <Area type="monotone" dataKey="risk" stroke="#10b981" strokeWidth={2} fill="url(#riskGradient)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
