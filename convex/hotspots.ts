import { v } from "convex/values";

import { internal } from "./_generated/api";
import { internalAction, internalMutation, query } from "./_generated/server";

type FirmsRow = {
  latitude: string;
  longitude: string;
  bright_ti4?: string;
  bright_ti5?: string;
  brightness?: string;
  confidence?: string;
  acq_date: string;
  acq_time?: string;
};

export const listRecent = query({
  args: {
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("hotspots")
      .withIndex("by_timestamp")
      .order("desc")
      .take(args.limit ?? 100);
  }
});

export const replaceRecent = internalMutation({
  args: {
    hotspots: v.array(
      v.object({
        lat: v.number(),
        lon: v.number(),
        brightness: v.number(),
        confidence: v.number(),
        timestamp: v.number()
      })
    )
  },
  handler: async (ctx, args) => {
    const cutoff = Date.now() - 48 * 60 * 60 * 1000;
    const stale = await ctx.db
      .query("hotspots")
      .withIndex("by_timestamp", (q) => q.lt("timestamp", cutoff))
      .collect();
    await Promise.all(stale.map((row) => ctx.db.delete(row._id)));
    await Promise.all(args.hotspots.map((hotspot) => ctx.db.insert("hotspots", hotspot)));
    return args.hotspots.length;
  }
});

export const refreshFromFirms = internalAction({
  args: {},
  handler: async (ctx) => {
    const key = process.env.NASA_FIRMS_MAP_KEY;
    if (!key) throw new Error("NASA_FIRMS_MAP_KEY is not configured");

    const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${key}/VIIRS_SNPP_NRT/world/24`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`NASA FIRMS request failed: ${response.status}`);
    }

    const text = await response.text();
    const rows = parseCsv(text);
    const hotspots = rows
      .map((row) => {
        const timestamp = parseFirmsTimestamp(row.acq_date, row.acq_time);
        return {
          lat: Number(row.latitude),
          lon: Number(row.longitude),
          brightness: Number(row.bright_ti4 ?? row.bright_ti5 ?? row.brightness ?? 0),
          confidence: confidenceToNumber(row.confidence),
          timestamp
        };
      })
      .filter((hotspot) => Number.isFinite(hotspot.lat) && Number.isFinite(hotspot.lon) && hotspot.lat > -12 && hotspot.lat < 8 && hotspot.lon > 94 && hotspot.lon < 142)
      .slice(0, 500);

    return await ctx.runMutation(internal.hotspots.replaceRecent, { hotspots });
  }
});

function parseCsv(text: string): FirmsRow[] {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/);
  if (!headerLine) return [];
  const headers = headerLine.split(",");
  return lines.map((line) => {
    const values = line.split(",");
    return headers.reduce<Record<string, string>>((row, header, index) => {
      row[header] = values[index] ?? "";
      return row;
    }, {}) as FirmsRow;
  });
}

function parseFirmsTimestamp(date: string, time?: string) {
  const padded = (time ?? "0000").padStart(4, "0");
  const iso = `${date}T${padded.slice(0, 2)}:${padded.slice(2)}:00Z`;
  const value = Date.parse(iso);
  return Number.isFinite(value) ? value : Date.now();
}

function confidenceToNumber(value?: string) {
  if (!value) return 0;
  if (value === "l") return 35;
  if (value === "n") return 65;
  if (value === "h") return 90;
  return Number(value) || 0;
}
