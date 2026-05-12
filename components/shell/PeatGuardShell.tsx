"use client";

import { UserButton } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Bell, Bot, Flame, LayoutDashboard, Map, Radio, Settings, ShieldCheck } from "lucide-react";

import { FloatingAssistant } from "@/components/assistant/FloatingAssistant";
import { useUserSync } from "@/hooks/useUserSync";

const nav = [
  { href: "/dashboard", label: "Command", icon: LayoutDashboard },
  { href: "/map", label: "Risk Map", icon: Map },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/monitoring", label: "Monitoring", icon: Radio },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function PeatGuardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useUserSync();

  return (
    <div className="min-h-screen bg-[#0a0d0f] text-slate-200">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[236px] border-r border-[#1e2a30] bg-[#0f1316]/95 p-4 backdrop-blur-xl lg:block">
        <Link href="/dashboard" className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-400/10 text-emerald-300 shadow-glow">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="font-display text-xl font-bold tracking-[0.08em] text-slate-100">PEATGUARD</div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">Fire Risk Ops</div>
          </div>
        </Link>

        <nav className="space-y-1">
          {nav.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  active
                    ? "border-l-2 border-emerald-400 bg-emerald-400/10 pl-[14px] text-emerald-300"
                    : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"
                }`}
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-4 right-4 rounded-lg border border-cyan-400/15 bg-cyan-400/[0.04] p-3">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-cyan-300">
            <span className="live-dot" />
            Convex realtime
          </div>
          <div className="mt-2 text-xs leading-5 text-slate-500">Live hotspots, weather, risk predictions, and alerts stream into the command surface.</div>
        </div>
      </aside>

      <header className="fixed left-0 right-0 top-0 z-10 flex h-16 items-center justify-between border-b border-[#1e2a30] bg-[#0a0d0f]/88 px-4 backdrop-blur-xl lg:left-[236px] lg:px-6">
        <div className="flex items-center gap-3">
          <Flame className="text-emerald-300" size={18} />
          <div>
            <div className="font-display text-base font-semibold uppercase tracking-[0.08em] text-slate-100">Peatland Operations Center</div>
            <div className="font-mono text-[10px] text-slate-500">Borneo sector · tactical monitoring grid</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="badge badge-info hidden sm:inline-flex">LIVE</span>
          <UserButton afterSignOutUrl="/sign-in" />
        </div>
      </header>

      <main className="pt-16 lg:pl-[236px]">
        <div className="min-h-[calc(100vh-64px)] p-4 lg:p-6">{children}</div>
      </main>
      <FloatingAssistant />
    </div>
  );
}
