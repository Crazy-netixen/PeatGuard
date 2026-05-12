import { v } from "convex/values";

import { internal } from "./_generated/api";
import { REGIONS } from "../lib/constants";
import { internalAction, internalMutation, internalQuery, query } from "./_generated/server";

export const latest = query({
  args: {
    region: v.string()
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("weatherData")
      .withIndex("by_region_timestamp", (q) => q.eq("region", args.region))
      .order("desc")
      .first();
  }
});

export const latestInternal = internalQuery({
  args: {
    region: v.string()
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("weatherData")
      .withIndex("by_region_timestamp", (q) => q.eq("region", args.region))
      .order("desc")
      .first();
  }
});

export const insertWeather = internalMutation({
  args: {
    region: v.string(),
    temp: v.number(),
    humidity: v.number(),
    rainfall: v.number(),
    wind: v.number(),
    timestamp: v.number()
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("weatherData", args);
  }
});

export const refreshRegion = internalAction({
  args: {
    region: v.string(),
    lat: v.number(),
    lon: v.number()
  },
  handler: async (ctx, args) => {
    const key = process.env.OPENWEATHER_API_KEY;
    if (!key) throw new Error("OPENWEATHER_API_KEY is not configured");

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${args.lat}&lon=${args.lon}&units=metric&appid=${key}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`OpenWeather request failed: ${response.status}`);
    const data = await response.json();

    return await ctx.runMutation(internal.weather.insertWeather, {
      region: args.region,
      temp: Number(data.main?.temp ?? 0),
      humidity: Number(data.main?.humidity ?? 0),
      rainfall: Number(data.rain?.["1h"] ?? data.rain?.["3h"] ?? 0),
      wind: Number(data.wind?.speed ?? 0),
      timestamp: Date.now()
    });
  }
});

export const refreshAllRegions = internalAction({
  args: {},
  handler: async (ctx) => {
    const results = [];
    for (const region of REGIONS) {
      results.push(
        await ctx.runAction(internal.weather.refreshRegion, {
          region: region.name,
          lat: region.lat,
          lon: region.lon
        })
      );
    }
    return results.length;
  }
});
