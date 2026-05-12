import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(timestamp?: number) {
  if (!timestamp) return "no signal";
  const delta = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(delta / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function severityClass(severity?: string) {
  const normalized = severity?.toUpperCase();
  if (normalized === "HIGH" || normalized === "CRITICAL") return "badge-high";
  if (normalized === "MED" || normalized === "MEDIUM") return "badge-med";
  return "badge-low";
}
