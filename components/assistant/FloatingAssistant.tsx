"use client";

import { useAction, useQuery } from "convex/react";
import { Bot, Send, X } from "lucide-react";
import { useState } from "react";

import { api } from "@/convex/_generated/api";
import type { Hotspot, Prediction, WeatherData } from "@/types/domain";

export function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState("Ask for a brief risk summary or field priority.");
  const [loading, setLoading] = useState(false);
  const ask = useAction(api.chatbot.ask);
  const weather = useQuery(api.weather.latest, { region: "Borneo North" }) as WeatherData | null | undefined;
  const hotspots = useQuery(api.hotspots.listRecent, { limit: 25 }) as Hotspot[] | undefined;
  const predictions = useQuery(api.predictions.listLatest, { limit: 1 }) as Prediction[] | undefined;

  const send = async () => {
    const prompt = input.trim();
    if (!prompt) return;
    setInput("");
    setLoading(true);
    try {
      const response = await ask({
        prompt,
        context: {
          activeHotspots: hotspots?.length ?? 0,
          riskLevel: predictions?.[0]?.severity ?? "UNKNOWN",
          risk: predictions?.[0]?.risk ?? 0,
          humidity: weather?.humidity ?? null,
          temperature: weather?.temp ?? null
        }
      });
      setAnswer(response.text);
    } catch (error) {
      setAnswer(error instanceof Error ? error.message : "Assistant unavailable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-30">
      {open && (
        <div className="mb-3 w-[min(360px,calc(100vw-32px))] rounded-xl border border-cyan-400/20 bg-[#111518]/95 p-3 shadow-2xl backdrop-blur-xl">
          <div className="mb-3 flex items-center gap-2">
            <Bot size={16} className="text-cyan-300" />
            <div className="flex-1 font-display text-sm font-semibold uppercase tracking-[0.08em] text-slate-100">PeatGuard AI</div>
            <button className="text-slate-500 hover:text-slate-200" onClick={() => setOpen(false)} aria-label="Close assistant">
              <X size={16} />
            </button>
          </div>
          <div className="mb-3 max-h-40 overflow-y-auto rounded-lg border border-cyan-400/15 bg-cyan-400/[0.05] p-3 text-xs leading-5 text-slate-300">
            {loading ? "Generating operational response..." : answer}
          </div>
          <div className="flex gap-2">
            <input
              className="h-9 min-w-0 flex-1 rounded-md border border-[#1e2a30] bg-white/[0.04] px-3 text-xs text-slate-100 outline-none placeholder:text-slate-600"
              placeholder="Ask PeatGuard..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void send();
              }}
            />
            <button className="btn btn-primary h-9 px-3" onClick={() => void send()} disabled={loading} aria-label="Send">
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
      <button
        className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/15 text-cyan-200 shadow-[0_0_26px_rgba(6,182,212,0.24)] backdrop-blur-xl transition hover:bg-cyan-400/20"
        onClick={() => setOpen((value) => !value)}
        aria-label="Toggle AI assistant"
      >
        <Bot size={21} />
      </button>
    </div>
  );
}
