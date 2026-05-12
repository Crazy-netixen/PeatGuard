import { v } from "convex/values";

import { mutation, query } from "./_generated/server";

export const updateMyLocation = mutation({
  args: {
    lat: v.number(),
    lon: v.number()
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Authentication required");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User record not initialized");

    const timestamp = Date.now();
    await ctx.db.insert("locations", {
      userId: user._id,
      lat: args.lat,
      lon: args.lon,
      timestamp
    });
    await ctx.db.patch(user._id, {
      lastLocation: { lat: args.lat, lon: args.lon, timestamp },
      updatedAt: timestamp
    });
  }
});

export const latestMine = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) return null;
    return await ctx.db
      .query("locations")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .first();
  }
});
