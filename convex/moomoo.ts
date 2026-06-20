import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ── Legacy userId-based (kept for backward compatibility) ─────────────────────

export const getBrokerConnection = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return ctx.db
      .query("brokerConnections")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();
  }
});

export const upsertBrokerConnection = mutation({
  args: {
    userId: v.id("users"),
    environment: v.union(v.literal("SIMULATE"), v.literal("REAL")),
    host: v.string(),
    port: v.number(),
    active: v.boolean()
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("brokerConnections")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, { broker: "moomoo", ...args, updatedAt: Date.now() });
      return existing._id;
    }
    return ctx.db.insert("brokerConnections", {
      broker: "moomoo",
      ...args,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  }
});

export const recordBrokerOrder = mutation({
  args: {
    userId: v.id("users"),
    symbol: v.string(),
    side: v.string(),
    quantity: v.number(),
    orderType: v.string(),
    environment: v.union(v.literal("SIMULATE"), v.literal("REAL")),
    status: v.string(),
    brokerOrderId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("brokerOrders", { broker: "moomoo", ...args, createdAt: Date.now() });
  }
});

export const upsertBrokerSubscription = mutation({
  args: {
    userId: v.id("users"),
    symbol: v.string(),
    dataType: v.string(),
    active: v.boolean()
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("brokerSubscriptions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    const match = existing.find((s) => s.symbol === args.symbol && s.dataType === args.dataType);
    if (match) {
      await ctx.db.patch(match._id, { ...args, broker: "moomoo", updatedAt: Date.now() });
      return match._id;
    }
    return ctx.db.insert("brokerSubscriptions", {
      broker: "moomoo",
      ...args,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  }
});

// ── clerkId-based (used by frontend & API routes) ─────────────────────────────

export const getBrokerConnectionByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    if (!user) return null;
    return ctx.db
      .query("brokerConnections")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();
  }
});

export const upsertBrokerConnectionByClerkId = mutation({
  args: {
    clerkId: v.string(),
    environment: v.union(v.literal("SIMULATE"), v.literal("REAL")),
    host: v.string(),
    port: v.number(),
    active: v.boolean()
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    if (!user) throw new Error("User not found");
    const { clerkId, ...rest } = args;
    const existing = await ctx.db
      .query("brokerConnections")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        broker: "moomoo",
        userId: user._id,
        ...rest,
        updatedAt: Date.now()
      });
      return existing._id;
    }
    return ctx.db.insert("brokerConnections", {
      broker: "moomoo",
      userId: user._id,
      ...rest,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  }
});

export const getBrokerOrdersByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    if (!user) return [];
    return ctx.db
      .query("brokerOrders")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(30);
  }
});

export const recordBrokerOrderByClerkId = mutation({
  args: {
    clerkId: v.string(),
    symbol: v.string(),
    side: v.string(),
    quantity: v.number(),
    price: v.optional(v.number()),
    orderType: v.string(),
    environment: v.union(v.literal("SIMULATE"), v.literal("REAL")),
    status: v.string(),
    brokerOrderId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    if (!user) throw new Error("User not found");
    const { clerkId, ...rest } = args;
    return ctx.db.insert("brokerOrders", {
      broker: "moomoo",
      userId: user._id,
      ...rest,
      createdAt: Date.now()
    });
  }
});

export const getBrokerSubscriptionsByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    if (!user) return [];
    return ctx.db
      .query("brokerSubscriptions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
  }
});

export const upsertBrokerSubscriptionByClerkId = mutation({
  args: {
    clerkId: v.string(),
    symbol: v.string(),
    dataType: v.string(),
    active: v.boolean()
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    if (!user) throw new Error("User not found");
    const existing = await ctx.db
      .query("brokerSubscriptions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    const match = existing.find((s) => s.symbol === args.symbol && s.dataType === args.dataType);
    const payload = {
      broker: "moomoo" as const,
      userId: user._id,
      symbol: args.symbol,
      dataType: args.dataType,
      active: args.active,
      updatedAt: Date.now()
    };
    if (match) {
      await ctx.db.patch(match._id, payload);
      return match._id;
    }
    return ctx.db.insert("brokerSubscriptions", { ...payload, createdAt: Date.now() });
  }
});
