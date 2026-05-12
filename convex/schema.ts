import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    lastLocation: v.optional(v.object({ lat: v.number(), lon: v.number(), timestamp: v.number() })),
    createdAt: v.number(),
    updatedAt: v.number()
  }).index("by_clerk_id", ["clerkId"]),

  locations: defineTable({
    userId: v.id("users"),
    lat: v.number(),
    lon: v.number(),
    timestamp: v.number()
  })
    .index("by_user", ["userId"])
    .index("by_timestamp", ["timestamp"]),

  hotspots: defineTable({
    lat: v.number(),
    lon: v.number(),
    brightness: v.number(),
    confidence: v.number(),
    timestamp: v.number()
  }).index("by_timestamp", ["timestamp"]),

  weatherData: defineTable({
    region: v.string(),
    temp: v.number(),
    humidity: v.number(),
    rainfall: v.number(),
    wind: v.number(),
    timestamp: v.number()
  })
    .index("by_region_timestamp", ["region", "timestamp"])
    .index("by_timestamp", ["timestamp"]),

  predictions: defineTable({
    region: v.string(),
    risk: v.number(),
    severity: v.union(v.literal("LOW"), v.literal("MED"), v.literal("MEDIUM"), v.literal("HIGH"), v.literal("CRITICAL")),
    timestamp: v.number()
  })
    .index("by_region_timestamp", ["region", "timestamp"])
    .index("by_timestamp", ["timestamp"]),

  alerts: defineTable({
    region: v.string(),
    severity: v.union(v.literal("LOW"), v.literal("MED"), v.literal("MEDIUM"), v.literal("HIGH"), v.literal("CRITICAL")),
    message: v.string(),
    timestamp: v.number(),
    acknowledged: v.boolean()
  })
    .index("by_acknowledged_timestamp", ["acknowledged", "timestamp"])
    .index("by_timestamp", ["timestamp"]),

  settings: defineTable({
    userId: v.id("users"),
    alertsEnabled: v.boolean(),
    alertThreshold: v.number(),
    liveLocation: v.boolean(),
    theme: v.union(v.literal("dark"), v.literal("system")),
    updatedAt: v.number()
  }).index("by_user", ["userId"]),

  videoFeeds: defineTable({
    name: v.string(),
    streamUrl: v.string(),
    status: v.union(v.literal("live"), v.literal("standby"), v.literal("offline"))
  }).index("by_status", ["status"])
});
