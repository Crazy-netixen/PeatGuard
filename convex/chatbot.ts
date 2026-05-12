import { GoogleGenerativeAI } from "@google/generative-ai";
import { v } from "convex/values";

import { action } from "./_generated/server";

export const ask = action({
  args: {
    prompt: v.string(),
    context: v.object({
      activeHotspots: v.number(),
      riskLevel: v.string(),
      risk: v.number(),
      humidity: v.union(v.number(), v.null()),
      temperature: v.union(v.number(), v.null())
    })
  },
  handler: async (_ctx, args) => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY is not configured");

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = [
      "You are PeatGuard's operational climate-risk assistant.",
      "Respond concisely in 3-5 bullets or short sentences.",
      "Do not claim access to tools, memory, drones, or private data.",
      `Dashboard context: active hotspots=${args.context.activeHotspots}, risk=${Math.round(args.context.risk * 100)}%, severity=${args.context.riskLevel}, humidity=${args.context.humidity ?? "unknown"}%, temperature=${args.context.temperature ?? "unknown"}C.`,
      `Operator question: ${args.prompt}`
    ].join("\n");

    const result = await model.generateContent(prompt);
    return { text: result.response.text() };
  }
});
