import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const executeTrade = mutation({
  args: {
    symbol: v.string(),
    side: v.union(v.literal("BUY"), v.literal("SELL")),
    market: v.union(v.literal("SG"), v.literal("HKEX")),
    qty: v.number(),
    price: v.number()
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated.");
    }

    if (args.qty <= 0 || args.price <= 0) {
      throw new Error("Quantity and price must be positive.");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User record not found.");
    }

    const total = args.price * args.qty;
    const walletBalance = user.walletBalance ?? 0;

    if (args.side === "BUY") {
      if (walletBalance < total) {
        throw new Error("Insufficient funds");
      }
      await ctx.db.patch(user._id, { walletBalance: walletBalance - total });
    } else {
      await ctx.db.patch(user._id, { walletBalance: walletBalance + total });
    }

    const tradeId = await ctx.db.insert("trades", {
      userId: user._id,
      symbol: args.symbol,
      side: args.side,
      market: args.market,
      qty: args.qty,
      price: args.price,
      timestamp: Date.now()
    });

    return { tradeId, walletBalance: walletBalance + (args.side === "BUY" ? -total : total) };
  }
});
