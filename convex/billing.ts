import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";

type Plan = "free" | "pro" | "enterprise";

function resolvePlanFromPriceId(priceId: string): Plan | null {
  if (priceId === process.env.STRIPE_PRICE_PRO) return "pro";
  if (priceId === process.env.STRIPE_PRICE_ENTERPRISE) return "enterprise";
  return null;
}

export const addFunds = internalMutation({
  args: {
    clerkId: v.string(),
    amount: v.number(),
    checkoutSessionId: v.string()
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error(`No user found for Clerk id ${args.clerkId}.`);
    }

    const alreadyApplied = await ctx.db
      .query("payments")
      .withIndex("by_checkout_session", (q) => q.eq("stripeCheckoutSessionId", args.checkoutSessionId))
      .unique();

    if (alreadyApplied) {
      return { ok: true, userId: user._id, deduped: true };
    }

    await ctx.db.patch(user._id, {
      walletBalance: (user.walletBalance ?? 0) + args.amount
    });

    await ctx.db.insert("payments", {
      userId: user._id,
      stripeCheckoutSessionId: args.checkoutSessionId,
      amount: args.amount,
      currency: "usd",
      status: "settled",
      type: "top_up",
      createdAt: Date.now()
    });

    return { ok: true, userId: user._id, deduped: false };
  }
});

export const changePlan = internalMutation({
  args: {
    clerkId: v.string(),
    priceId: v.string()
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error(`No user found for Clerk id ${args.clerkId}.`);
    }

    const usedPriceIds = user.usedPriceIds ?? [];
    if (usedPriceIds.includes(args.priceId)) {
      return { ok: true, userId: user._id, deduped: true };
    }

    const plan = resolvePlanFromPriceId(args.priceId);
    if (!plan) {
      throw new Error(`Unrecognized Stripe price id ${args.priceId}.`);
    }

    await ctx.db.patch(user._id, {
      plan,
      usedPriceIds: [...usedPriceIds, args.priceId]
    });

    return { ok: true, userId: user._id, plan, deduped: false };
  }
});

/**
 * Used by the stripe-sync script to check idempotency before writing.
 * Returns true if a payment record already exists for this Stripe checkout session.
 */
export const isCheckoutSessionSynced = query({
  args: { stripeCheckoutSessionId: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("payments")
      .withIndex("by_checkout_session", (q) =>
        q.eq("stripeCheckoutSessionId", args.stripeCheckoutSessionId)
      )
      .unique();
    return existing !== null;
  }
});

export const getSubscriptionByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();
  }
});

export const getCashLedgerByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      return {
        balance: 0,
        movements: []
      };
    }

    const balance = await ctx.db
      .query("cashBalances")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    const movements = await ctx.db
      .query("cashMovements")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const orderedMovements = [...movements]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 8);

    return {
      balance: balance?.balance ?? 0,
      movements: orderedMovements
    };
  }
});

export const syncSubscription = mutation({
  args: {
    userId: v.id("users"),
    stripeCustomerId: v.string(),
    stripeSubscriptionId: v.string(),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    status: v.string(),
    currentPeriodEnd: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
      return existing._id;
    }

    return ctx.db.insert("subscriptions", { ...args, updatedAt: Date.now() });
  }
});

export const recordPayment = mutation({
  args: {
    userId: v.id("users"),
    stripeCheckoutSessionId: v.optional(v.string()),
    stripePaymentIntentId: v.optional(v.string()),
    stripeInvoiceId: v.optional(v.string()),
    amount: v.number(),
    currency: v.string(),
    status: v.string(),
    type: v.union(v.literal("subscription"), v.literal("top_up"), v.literal("invoice"))
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("payments", { ...args, createdAt: Date.now() });
  }
});

export const applyDepositSettlement = mutation({
  args: {
    clerkId: v.string(),
    stripeCheckoutSessionId: v.string(),
    stripePaymentIntentId: v.optional(v.string()),
    amount: v.number(),
    currency: v.string(),
    status: v.union(v.literal("settled"), v.literal("failed"))
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error(`No user found for Clerk id ${args.clerkId}.`);
    }

    const existingPayment = await ctx.db
      .query("payments")
      .withIndex("by_checkout_session", (q) => q.eq("stripeCheckoutSessionId", args.stripeCheckoutSessionId))
      .unique();

    if (!existingPayment) {
      await ctx.db.insert("payments", {
        userId: user._id,
        stripeCheckoutSessionId: args.stripeCheckoutSessionId,
        stripePaymentIntentId: args.stripePaymentIntentId,
        amount: args.amount,
        currency: args.currency,
        status: args.status,
        type: "top_up",
        createdAt: Date.now()
      });
    }

    const existingMovement = await ctx.db
      .query("cashMovements")
      .withIndex("by_reference", (q) => q.eq("reference", args.stripeCheckoutSessionId))
      .unique();

    if (!existingMovement) {
      await ctx.db.insert("cashMovements", {
        userId: user._id,
        type: "deposit",
        amount: args.amount,
        status: args.status,
        reference: args.stripeCheckoutSessionId,
        createdAt: Date.now()
      });
    }

    if (args.status === "settled") {
      const existingBalance = await ctx.db
        .query("cashBalances")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .unique();

      if (existingBalance) {
        await ctx.db.patch(existingBalance._id, {
          balance: existingBalance.balance + args.amount,
          updatedAt: Date.now()
        });
      } else {
        await ctx.db.insert("cashBalances", {
          userId: user._id,
          balance: args.amount,
          updatedAt: Date.now()
        });
      }
    }

    return { ok: true, userId: user._id };
  }
});

export const applySubscriptionCheckout = mutation({
  args: {
    clerkId: v.string(),
    stripeCheckoutSessionId: v.string(),
    stripeCustomerId: v.string(),
    stripeSubscriptionId: v.string(),
    stripeInvoiceId: v.optional(v.string()),
    stripePaymentIntentId: v.optional(v.string()),
    amount: v.number(),
    currency: v.string(),
    plan: v.union(v.literal("pro"), v.literal("enterprise")),
    status: v.string(),
    currentPeriodEnd: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error(`No user found for Clerk id ${args.clerkId}.`);
    }

    await ctx.db.patch(user._id, {
      plan: args.plan,
      stripeCustomerId: args.stripeCustomerId
    });

    const existingSubscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (existingSubscription) {
      await ctx.db.patch(existingSubscription._id, {
        stripeCustomerId: args.stripeCustomerId,
        stripeSubscriptionId: args.stripeSubscriptionId,
        plan: args.plan,
        status: args.status,
        currentPeriodEnd: args.currentPeriodEnd,
        updatedAt: Date.now()
      });
    } else {
      await ctx.db.insert("subscriptions", {
        userId: user._id,
        stripeCustomerId: args.stripeCustomerId,
        stripeSubscriptionId: args.stripeSubscriptionId,
        plan: args.plan,
        status: args.status,
        currentPeriodEnd: args.currentPeriodEnd,
        updatedAt: Date.now()
      });
    }

    const existingPayment = await ctx.db
      .query("payments")
      .withIndex("by_checkout_session", (q) => q.eq("stripeCheckoutSessionId", args.stripeCheckoutSessionId))
      .unique();

    if (!existingPayment) {
      await ctx.db.insert("payments", {
        userId: user._id,
        stripeCheckoutSessionId: args.stripeCheckoutSessionId,
        stripePaymentIntentId: args.stripePaymentIntentId,
        stripeInvoiceId: args.stripeInvoiceId,
        amount: args.amount,
        currency: args.currency,
        status: "settled",
        type: "subscription",
        createdAt: Date.now()
      });
    }

    return { ok: true, userId: user._id };
  }
});

export const syncSubscriptionStatus = mutation({
  args: {
    clerkId: v.string(),
    stripeCustomerId: v.string(),
    stripeSubscriptionId: v.string(),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    status: v.string(),
    currentPeriodEnd: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error(`No user found for Clerk id ${args.clerkId}.`);
    }

    await ctx.db.patch(user._id, {
      plan: args.plan,
      stripeCustomerId: args.stripeCustomerId
    });

    const existingSubscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    if (existingSubscription) {
      await ctx.db.patch(existingSubscription._id, {
        stripeCustomerId: args.stripeCustomerId,
        stripeSubscriptionId: args.stripeSubscriptionId,
        plan: args.plan,
        status: args.status,
        currentPeriodEnd: args.currentPeriodEnd,
        updatedAt: Date.now()
      });
    } else {
      await ctx.db.insert("subscriptions", {
        userId: user._id,
        stripeCustomerId: args.stripeCustomerId,
        stripeSubscriptionId: args.stripeSubscriptionId,
        plan: args.plan,
        status: args.status,
        currentPeriodEnd: args.currentPeriodEnd,
        updatedAt: Date.now()
      });
    }

    return { ok: true, userId: user._id };
  }
});
