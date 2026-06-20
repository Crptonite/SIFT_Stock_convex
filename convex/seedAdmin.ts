// convex/seedAdmin.ts
// WARNING: This mutation is for local development only.
// It must never be called against a production Convex deployment.

import { mutation } from "./_generated/server";

export const seedAdmin = mutation({
  args: {},

  handler: async (ctx) => {
    if (process.env.CONVEX_CLOUD_URL?.includes("convex.cloud") && !process.env.ALLOW_SEED_IN_PROD) {
      throw new Error(
        "seedAdmin must not be run in production. " +
          "Set ALLOW_SEED_IN_PROD=true only in a sandboxed staging environment."
      );
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", "admin_seed")
      )
      .first();

    if (existing) {
      return {
        success: false,
        message: "Admin already exists",
        userId: existing._id
      };
    }

    const userId = await ctx.db.insert("users", {
      clerkId: "admin_seed",

      email: "admin@example.com",

      username: "admin",

      role: "admin",

      plan: "enterprise",

      stripeCustomerId: undefined,

      sentryUserId: undefined,

      createdAt: Date.now()
    });

    // Minimal starter credits for development testing only
    await ctx.db.insert("cashBalances", {
      userId,
      balance: 10000,
      updatedAt: Date.now()
    });

    await ctx.db.insert("usageCredits", {
      userId,
      balance: 500,
      updatedAt: Date.now()
    });

    return {
      success: true,
      userId
    };
  }
});