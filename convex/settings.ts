import { v } from "convex/values";

import { mutation, query, type QueryCtx } from "./_generated/server";

async function currentUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  return await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
    .unique();
}

export const getMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) {
      return {
        alertsEnabled: true,
        alertThreshold: 0.75,
        liveLocation: true,
        theme: "dark" as const
      };
    }

    const existing = await ctx.db
      .query("settings")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    return (
      existing ?? {
        alertsEnabled: true,
        alertThreshold: 0.75,
        liveLocation: true,
        theme: "dark" as const
      }
    );
  }
});

export const updateMine = mutation({
  args: {
    alertsEnabled: v.optional(v.boolean()),
    alertThreshold: v.optional(v.number()),
    liveLocation: v.optional(v.boolean()),
    theme: v.optional(v.union(v.literal("dark"), v.literal("system")))
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Authentication required");
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User record not initialized");

    const existing = await ctx.db
      .query("settings")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();
    const patch = {
      ...args,
      updatedAt: Date.now()
    };

    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return existing._id;
    }

    return await ctx.db.insert("settings", {
      userId: user._id,
      alertsEnabled: args.alertsEnabled ?? true,
      alertThreshold: args.alertThreshold ?? 0.75,
      liveLocation: args.liveLocation ?? true,
      theme: args.theme ?? "dark",
      updatedAt: Date.now()
    });
  }
});
