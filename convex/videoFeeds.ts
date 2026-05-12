import { v } from "convex/values";

import { mutation, query } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("videoFeeds").collect();
  }
});

export const upsert = mutation({
  args: {
    name: v.string(),
    streamUrl: v.string(),
    status: v.union(v.literal("live"), v.literal("standby"), v.literal("offline"))
  },
  handler: async (ctx, args) => {
    const existing = (await ctx.db.query("videoFeeds").collect()).find((feed) => feed.streamUrl === args.streamUrl);
    if (existing) {
      await ctx.db.patch(existing._id, args);
      return existing._id;
    }
    return await ctx.db.insert("videoFeeds", args);
  }
});
