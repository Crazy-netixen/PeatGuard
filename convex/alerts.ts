import { v } from "convex/values";

import { internalMutation, mutation, query } from "./_generated/server";

export const listActive = query({
  args: {
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("alerts")
      .withIndex("by_acknowledged_timestamp", (q) => q.eq("acknowledged", false))
      .order("desc")
      .take(args.limit ?? 20);
  }
});

export const acknowledge = mutation({
  args: {
    id: v.id("alerts")
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { acknowledged: true });
  }
});

export const create = internalMutation({
  args: {
    region: v.string(),
    severity: v.union(v.literal("LOW"), v.literal("MED"), v.literal("MEDIUM"), v.literal("HIGH"), v.literal("CRITICAL")),
    message: v.string(),
    timestamp: v.number()
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("alerts", {
      ...args,
      acknowledged: false
    });
  }
});
