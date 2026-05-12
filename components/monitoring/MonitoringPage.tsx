"use client";

import { useQuery } from "convex/react";
import dynamic from "next/dynamic";
import { Play, Radio, Signal, Video } from "lucide-react";
import { useMemo, useState } from "react";

import { api } from "@/convex/_generated/api";
import { SAMPLE_VIDEO_FEEDS } from "@/lib/constants";
import type { VideoFeed } from "@/types/domain";

const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

export function MonitoringPage() {
  const storedFeeds = useQuery(api.videoFeeds.list) as VideoFeed[] | undefined;
  const feeds = useMemo(() => (storedFeeds?.length ? storedFeeds : SAMPLE_VIDEO_FEEDS), [storedFeeds]);
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const selected = feeds.find((feed) => feed.streamUrl === selectedUrl) ?? feeds[0];

  return (
    <div className="space-y-5" style={{ animation: "fade-in 0.3s ease" }}>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-[0.06em] text-slate-100">Live Monitoring</h1>
          <div className="mt-1 font-mono text-xs text-slate-500">MP4/HLS playback · no custom streaming infrastructure</div>
        </div>
        <span className="badge badge-high">
          <span className="live-dot live-dot-red" />
          {feeds.filter((feed) => feed.status === "live").length} live feeds
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="card overflow-hidden p-0">
          <div className="flex items-center gap-3 border-b border-[#1e2a30] px-4 py-3">
            <span className={selected.status === "live" ? "live-dot live-dot-red" : "live-dot"} />
            <div className="flex-1">
              <div className="font-display text-base font-semibold uppercase tracking-[0.06em] text-slate-100">{selected.name}</div>
              <div className="font-mono text-[10px] text-slate-500">{selected.streamUrl}</div>
            </div>
            <span className={`badge ${selected.status === "live" ? "badge-high" : selected.status === "standby" ? "badge-med" : "badge-low"}`}>{selected.status}</span>
          </div>

          <div className="relative aspect-video bg-[#060c0e]">
            {selected.status === "offline" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-500">
                <Video size={34} />
                <div className="font-mono text-xs uppercase tracking-[0.12em]">No feed signal</div>
              </div>
            ) : (
              <ReactPlayer url={selected.streamUrl} width="100%" height="100%" controls playing muted config={{ file: { forceHLS: selected.streamUrl.endsWith(".m3u8") } }} />
            )}
          </div>

          <div className="grid gap-3 border-t border-[#1e2a30] p-4 sm:grid-cols-4">
            <Telemetry label="Mode" value="THERMAL" />
            <Telemetry label="Altitude" value="142m" />
            <Telemetry label="Signal" value="STRONG" />
            <Telemetry label="Max temp" value="52.3°C" />
          </div>
        </section>

        <aside className="space-y-3">
          {feeds.map((feed) => (
            <button
              key={feed.streamUrl}
              className={`card w-full p-3 text-left transition hover:border-emerald-400/25 ${selected.streamUrl === feed.streamUrl ? "border-emerald-400/40" : ""}`}
              onClick={() => setSelectedUrl(feed.streamUrl)}
            >
              <div className="mb-3 flex h-24 items-center justify-center rounded-lg border border-[#1e2a30] bg-[#060c0e] text-slate-500">
                {feed.status === "live" ? <Play className="text-red-300" size={24} /> : <Radio className="text-amber-300" size={24} />}
              </div>
              <div className="flex items-center gap-2">
                <Signal size={13} className={feed.status === "live" ? "text-emerald-300" : "text-slate-500"} />
                <div className="flex-1 truncate font-mono text-xs text-slate-300">{feed.name}</div>
                <span className={`badge ${feed.status === "live" ? "badge-high" : feed.status === "standby" ? "badge-med" : "badge-low"}`}>{feed.status}</span>
              </div>
            </button>
          ))}
        </aside>
      </div>
    </div>
  );
}

function Telemetry({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#1e2a30] bg-[#111518] p-3">
      <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className="mt-1 font-mono text-xs text-slate-200">{value}</div>
    </div>
  );
}
