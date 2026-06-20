import { action } from "./_generated/server";
import { v } from "convex/values";

export const fetchQuote = action({
  args: { symbol: v.string() },
  handler: async (_ctx, args) => {
    return {
      symbol: args.symbol,
      note: "Replace with Finnhub quote fetch and cache write-through logic."
    };
  }
});
