import type { Hotspot } from "@/types/domain";

export type FirmsHotspot = Hotspot;

export function normalizeFirmsConfidence(value: string | number | undefined) {
  if (value === "l") return 35;
  if (value === "n") return 65;
  if (value === "h") return 90;
  return Number(value ?? 0) || 0;
}
