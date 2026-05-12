"use client";

import { useMutation, useQuery } from "convex/react";
import * as Slider from "@radix-ui/react-slider";
import * as Switch from "@radix-ui/react-switch";
import type * as React from "react";
import { Bell, LocateFixed, Moon, ShieldCheck } from "lucide-react";

import { api } from "@/convex/_generated/api";

export function SettingsPage() {
  const settings = useQuery(api.settings.getMine);
  const updateSettings = useMutation(api.settings.updateMine);

  const alertsEnabled = settings?.alertsEnabled ?? true;
  const alertThreshold = settings?.alertThreshold ?? 0.75;
  const liveLocation = settings?.liveLocation ?? true;
  const theme = settings?.theme ?? "dark";

  return (
    <div className="max-w-3xl space-y-4" style={{ animation: "fade-in 0.3s ease" }}>
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-[0.06em] text-slate-100">Settings</h1>
        <div className="mt-1 font-mono text-xs text-slate-500">Operator preferences are stored in Convex per user.</div>
      </div>

      <SettingsSection title="Alert Configuration" icon={Bell}>
        <div className="flex flex-col gap-4 py-2 md:flex-row md:items-center">
          <div className="flex-1">
            <div className="text-sm font-medium text-slate-100">Alert threshold</div>
            <div className="mt-1 text-xs text-slate-500">Generate high-risk alerts when fire probability exceeds this value.</div>
          </div>
          <div className="flex min-w-[260px] items-center gap-4">
            <Slider.Root
              className="relative flex h-5 flex-1 touch-none select-none items-center"
              min={0.4}
              max={0.95}
              step={0.01}
              value={[alertThreshold]}
              onValueChange={([value]) => void updateSettings({ alertThreshold: value })}
            >
              <Slider.Track className="relative h-1 flex-1 rounded-full bg-[#253035]">
                <Slider.Range className="absolute h-full rounded-full bg-emerald-400" />
              </Slider.Track>
              <Slider.Thumb className="block h-4 w-4 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.5)] outline-none" />
            </Slider.Root>
            <span className="w-12 text-right font-mono text-sm text-cyan-300">{Math.round(alertThreshold * 100)}%</span>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title="Notifications" icon={ShieldCheck}>
        <SettingSwitch
          label="Realtime alert notifications"
          sub="Enable alert cards, browser notifications, and escalation surface."
          checked={alertsEnabled}
          onCheckedChange={(checked) => void updateSettings({ alertsEnabled: checked })}
        />
      </SettingsSection>

      <SettingsSection title="Location & Privacy" icon={LocateFixed}>
        <SettingSwitch
          label="Live location sharing"
          sub="Share browser geolocation with the PeatGuard monitoring network."
          checked={liveLocation}
          onCheckedChange={(checked) => void updateSettings({ liveLocation: checked })}
        />
      </SettingsSection>

      <SettingsSection title="Theme" icon={Moon}>
        <SettingSwitch
          label="Dark tactical theme"
          sub="PeatGuard MVP ships with the preserved dark operational interface."
          checked={theme === "dark"}
          onCheckedChange={(checked) => void updateSettings({ theme: checked ? "dark" : "system" })}
        />
      </SettingsSection>
    </div>
  );
}

function SettingsSection({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <div className="mb-3 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.08em] text-slate-300">
        <Icon size={16} className="text-emerald-300" />
        {title}
      </div>
      {children}
    </section>
  );
}

function SettingSwitch({
  label,
  sub,
  checked,
  onCheckedChange
}: {
  label: string;
  sub: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-4 py-2">
      <div className="flex-1">
        <div className="text-sm font-medium text-slate-100">{label}</div>
        <div className="mt-1 text-xs text-slate-500">{sub}</div>
      </div>
      <Switch.Root
        className="relative h-6 w-11 rounded-full border border-[#253035] bg-[#253035] outline-none data-[state=checked]:border-emerald-400 data-[state=checked]:bg-emerald-400"
        checked={checked}
        onCheckedChange={onCheckedChange}
      >
        <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-slate-400 transition data-[state=checked]:translate-x-[20px] data-[state=checked]:bg-white" />
      </Switch.Root>
    </div>
  );
}
