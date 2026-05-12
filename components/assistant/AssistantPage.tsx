"use client";

import { useAction, useQuery } from "convex/react";
import { Bot, Send, Sparkles } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { api } from "@/convex/_generated/api";
import type { Hotspot, Prediction, WeatherData } from "@/types/domain";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

const prompts = ["Why is this region high risk?", "Summarize today's fire activity.", "What should field teams prioritize?"];

export function AssistantPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "PeatGuard assistant online. Ask for concise operational summaries, risk drivers, or immediate field priorities."
    }
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const weather = useQuery(api.weather.latest, { region: "Borneo North" }) as WeatherData | null | undefined;
  const hotspots = useQuery(api.hotspots.listRecent, { limit: 25 }) as Hotspot[] | undefined;
  const predictions = useQuery(api.predictions.listLatest, { limit: 3 }) as Prediction[] | undefined;
  const ask = useAction(api.chatbot.ask);

  const context = useMemo(
    () => ({
      activeHotspots: hotspots?.length ?? 0,
      riskLevel: predictions?.[0]?.severity ?? "UNKNOWN",
      risk: predictions?.[0]?.risk ?? 0,
      humidity: weather?.humidity ?? null,
      temperature: weather?.temp ?? null
    }),
    [hotspots?.length, predictions, weather]
  );

  const send = async (value: string) => {
    const prompt = value.trim();
    if (!prompt || loading) return;

    setInput("");
    setMessages((current) => [...current, { role: "user", text: prompt }]);
    setLoading(true);
    try {
      const response = await ask({ prompt, context });
      setMessages((current) => [...current, { role: "assistant", text: response.text }]);
      queueMicrotask(() => endRef.current?.scrollIntoView({ behavior: "smooth" }));
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: error instanceof Error ? error.message : "Unable to reach Gemini right now. Check GEMINI_API_KEY and try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4" style={{ animation: "fade-in 0.3s ease" }}>
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-[0.06em] text-slate-100">AI Environmental Assistant</h1>
        <div className="mt-1 font-mono text-xs text-slate-500">Gemini 1.5 Flash · dashboard context only · no memory or agents</div>
      </div>

      <div className="flex flex-wrap gap-2">
        {prompts.map((prompt) => (
          <button key={prompt} className="btn" onClick={() => void send(prompt)}>
            {prompt}
            <Sparkles size={13} />
          </button>
        ))}
      </div>

      <div className="card flex min-h-[440px] max-h-[calc(100vh-310px)] flex-col gap-3 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={`max-w-[85%] rounded-xl border px-4 py-3 text-sm leading-6 ${
              message.role === "assistant"
                ? "rounded-bl-sm border-cyan-400/15 bg-cyan-400/[0.06] text-slate-300"
                : "self-end rounded-br-sm border-emerald-400/15 bg-emerald-400/[0.08] text-slate-100"
            }`}
          >
            {message.text}
          </div>
        ))}
        {loading && (
          <div className="max-w-[85%] rounded-xl rounded-bl-sm border border-cyan-400/15 bg-cyan-400/[0.06] px-4 py-3 text-sm text-cyan-200">
            <span className="inline-flex items-center gap-2">
              <Bot size={15} />
              Generating operational response...
            </span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <ContextCard label="Active hotspots" value={String(context.activeHotspots)} />
        <ContextCard label="Risk level" value={context.riskLevel} />
        <ContextCard label="Weather" value={`${context.temperature ?? "--"}°C · ${context.humidity ?? "--"}% RH`} />
      </div>

      <div className="flex gap-2">
        <input
          className="h-11 flex-1 rounded-lg border border-[#1e2a30] bg-white/[0.04] px-4 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-emerald-400/40"
          placeholder="Ask about risk drivers, hotspots, or response priorities..."
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void send(input);
          }}
        />
        <button className="btn btn-primary h-11 px-5" onClick={() => void send(input)} disabled={loading}>
          <Send size={15} />
          Send
        </button>
      </div>
    </div>
  );
}

function ContextCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-4">
      <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className="mt-2 text-sm text-cyan-300">{value}</div>
    </div>
  );
}
