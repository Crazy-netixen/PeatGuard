import { v } from "convex/values";

import { internal } from "./_generated/api";
import { action, internalMutation, query } from "./_generated/server";

const severityValidator = v.union(v.literal("LOW"), v.literal("MED"), v.literal("MEDIUM"), v.literal("HIGH"), v.literal("CRITICAL"));

export const listLatest = query({
  args: {
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("predictions")
      .withIndex("by_timestamp")
      .order("desc")
      .take(args.limit ?? 20);
  }
});

export const insertPrediction = internalMutation({
  args: {
    region: v.string(),
    risk: v.number(),
    severity: severityValidator,
    timestamp: v.number()
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("predictions", args);
  }
});

export const refreshPrediction = action({
  args: {
    region: v.string()
  },
  handler: async (ctx, args) => {
    const weather = await ctx.runQuery(internal.weather.latestInternal, { region: args.region });
    if (!weather) throw new Error(`No weather data available for ${args.region}`);

    const mlUrl = process.env.ML_SERVICE_URL;
    if (!mlUrl) throw new Error("ML_SERVICE_URL is not configured");

    const body = {
      temperature: weather.temp,
      humidity: weather.humidity,
      rainfall: weather.rainfall,
      wind_speed: weather.wind,
      NDVI: estimateNdvi(weather.humidity, weather.rainfall),
      historical_fire_count: weather.humidity < 50 ? 6 : 2
    };

    const response = await fetch(`${mlUrl.replace(/\/$/, "")}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!response.ok) throw new Error(`ML service request failed: ${response.status}`);
    const prediction = (await response.json()) as { risk: number; severity: "LOW" | "MED" | "MEDIUM" | "HIGH" | "CRITICAL" };

    const timestamp = Date.now();
    await ctx.runMutation(internal.predictions.insertPrediction, {
      region: args.region,
      risk: prediction.risk,
      severity: prediction.severity,
      timestamp
    });

    if (prediction.risk > 0.75) {
      await ctx.runMutation(internal.alerts.create, {
        region: args.region,
        severity: prediction.severity === "MEDIUM" ? "HIGH" : prediction.severity,
        message: `Fire probability reached ${Math.round(prediction.risk * 100)}%. Hot, dry, windy conditions require field verification.`,
        timestamp
      });
    }

    return prediction;
  }
});

function estimateNdvi(humidity: number, rainfall: number) {
  const moisture = Math.min(1, Math.max(0, (humidity + rainfall * 10) / 100));
  return Number((0.25 + moisture * 0.45).toFixed(2));
}
