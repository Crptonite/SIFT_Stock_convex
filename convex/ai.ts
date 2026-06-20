import { action } from "./_generated/server";
import { v } from "convex/values";

export const summarizeTicker = action({
  args: {
    ticker: v.string(),
    provider: v.optional(v.union(v.literal("openai"), v.literal("gemini")))
  },
  handler: async (_ctx, args) => {
    return {
      ticker: args.ticker,
      provider: args.provider ?? "openai",
      note: "Replace with OpenRouter-backed orchestration."
    };
  }
});
