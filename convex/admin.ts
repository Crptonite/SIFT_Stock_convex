import { mutation, query, QueryCtx, MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { Doc } from "./_generated/dataModel";

function allowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS;
  if (!raw) {
    throw new Error(
      "ADMIN_EMAILS environment variable is not set. " +
        "Add a comma-separated list of allowed admin email addresses to your server environment."
    );
  }
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

async function requireAdmin(ctx: QueryCtx | MutationCtx): Promise<Doc<"users">> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated.");
  }

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
    .unique();

  if (!user) {
    throw new Error("User record not found.");
  }

  if (user.role !== "admin") {
    throw new Error("Admin privileges required.");
  }

  return user;
}

export const isCurrentUserAdmin = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return false;
    }
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    return user?.role === "admin";
  }
});

export const getAllTransactions = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const trades = await ctx.db.query("trades").collect();
    const sorted = [...trades].sort((a, b) => b.timestamp - a.timestamp);

    // Batch-fetch unique users to avoid N+1 queries
    const uniqueUserIds = [...new Set(sorted.map((t) => t.userId))];
    const userDocs = await Promise.all(uniqueUserIds.map((id) => ctx.db.get(id)));
    const emailByUser = new Map(
      uniqueUserIds.map((id, i) => [id, userDocs[i]?.email ?? "unknown"])
    );

    return sorted.map((trade) => ({
      _id: trade._id,
      userId: trade.userId,
      email: emailByUser.get(trade.userId) ?? "unknown",
      symbol: trade.symbol,
      side: trade.side,
      market: trade.market,
      qty: trade.qty,
      price: trade.price,
      total: trade.price * trade.qty,
      timestamp: trade.timestamp
    }));
  }
});

export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const users = await ctx.db.query("users").collect();

    // Batch-fetch subscriptions in parallel rather than sequentially
    const subscriptions = await Promise.all(
      users.map((user) =>
        ctx.db
          .query("subscriptions")
          .withIndex("by_user", (q) => q.eq("userId", user._id))
          .unique()
      )
    );

    return users.map((user, i) => {
      const subscription = subscriptions[i];
      return {
        _id: user._id,
        email: user.email,
        username: user.username ?? null,
        role: user.role,
        plan: user.plan,
        subscriptionStatus: subscription?.status ?? null,
        subscriptionPlan: subscription?.plan ?? user.plan,
        walletBalance: user.walletBalance ?? 0,
        usedPriceIds: user.usedPriceIds ?? [],
        createdAt: user.createdAt
      };
    });
  }
});

export const adjustUserBalance = mutation({
  args: {
    userId: v.id("users"),
    delta: v.number()
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);

    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new Error("Target user not found.");
    }

    const current = target.walletBalance ?? 0;
    const next = current + args.delta;
    if (next < 0) {
      throw new Error("Adjustment would drive wallet balance negative.");
    }

    await ctx.db.patch(target._id, { walletBalance: next });

    await ctx.db.insert("adminLogs", {
      adminId: admin._id,
      action: `adjustUserBalance(${args.delta})`,
      targetUser: target._id,
      timestamp: Date.now()
    });

    return { ok: true, userId: target._id, walletBalance: next };
  }
});

export const resetUserPlanHistory = mutation({
  args: {
    userId: v.id("users")
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);

    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new Error("Target user not found.");
    }

    await ctx.db.patch(target._id, { usedPriceIds: [] });

    await ctx.db.insert("adminLogs", {
      adminId: admin._id,
      action: "resetUserPlanHistory",
      targetUser: target._id,
      timestamp: Date.now()
    });

    return { ok: true, userId: target._id };
  }
});

export const createOrUpdateAdmin = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated.");
    }

    if (!allowedAdminEmails().includes(args.email.toLowerCase())) {
      throw new Error("This email is not allowed to create admin accounts.");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existing) {
      if (existing.role !== "admin") {
        await ctx.db.patch(existing._id, { role: "admin" });
      }
      return existing._id;
    }

    const userId = await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      role: "admin",
      plan: "enterprise",
      createdAt: Date.now()
    });

    return userId;
  }
});

export const getAdminStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    // Fetch all in parallel to reduce latency
    const [users, transactions, subscriptions, errors, payments] = await Promise.all([
      ctx.db.query("users").collect(),
      ctx.db.query("trades").collect(),
      ctx.db.query("subscriptions").collect(),
      ctx.db.query("errors").collect(),
      ctx.db.query("payments").collect()
    ]);

    const totalUsers = users.length;
    const totalTransactions = transactions.length;
    // Sum actual settled payments instead of hardcoded estimate
    const totalRevenue = payments
      .filter((p) => p.status === "settled" || p.status === "active")
      .reduce((sum, p) => sum + p.amount, 0);
    const activeErrors = errors.filter(
      (e) => e.severity === "high" || e.severity === "critical"
    ).length;
    const activeSubscriptions = subscriptions.filter((s) => s.status === "active").length;

    const usersByRole = {
      admin: users.filter((u) => u.role === "admin").length,
      pro: users.filter((u) => u.role === "pro").length,
      user: users.filter((u) => u.role === "user").length
    };

    const usersByPlan = {
      free: users.filter((u) => u.plan === "free").length,
      pro: users.filter((u) => u.plan === "pro").length,
      enterprise: users.filter((u) => u.plan === "enterprise").length
    };

    return {
      totalUsers,
      totalTransactions,
      totalRevenue,
      activeErrors,
      activeSubscriptions,
      usersByRole,
      usersByPlan,
      timestamp: Date.now()
    };
  }
});

export const searchUsers = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const users = await ctx.db.query("users").take(100);
    const lowerQuery = args.query.toLowerCase();

    return users.filter(
      user =>
        user.email.toLowerCase().includes(lowerQuery) ||
        (user.username?.toLowerCase().includes(lowerQuery) ?? false)
    );
  }
});

export const getUserDetails = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found.");
    }

    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    const logs = await ctx.db
      .query("adminLogs")
      .withIndex("by_admin", (q) => q.eq("adminId", args.userId))
      .take(50);

    const usageLogs = await ctx.db
      .query("usageLogs")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .take(50);

    return {
      ...user,
      subscription,
      logs,
      usageLogs
    };
  }
});

export const updateUserRole = mutation({
  args: {
    userId: v.id("users"),
    newRole: v.union(v.literal("user"), v.literal("pro"), v.literal("admin"))
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);

    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new Error("Target user not found.");
    }

    await ctx.db.patch(target._id, { role: args.newRole });

    await ctx.db.insert("adminLogs", {
      adminId: admin._id,
      action: `updateUserRole(${args.newRole})`,
      targetUser: target._id,
      timestamp: Date.now()
    });

    return { ok: true, userId: target._id, newRole: args.newRole };
  }
});

export const updateUserPlan = mutation({
  args: {
    userId: v.id("users"),
    newPlan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise"))
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);

    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new Error("Target user not found.");
    }

    await ctx.db.patch(target._id, { plan: args.newPlan });

    await ctx.db.insert("adminLogs", {
      adminId: admin._id,
      action: `updateUserPlan(${args.newPlan})`,
      targetUser: target._id,
      timestamp: Date.now()
    });

    return { ok: true, userId: target._id, newPlan: args.newPlan };
  }
});

export const saveDiscordWebhook = mutation({
  args: {
    webhookUrl: v.string(),
    webhookName: v.optional(v.string()),
    enabled: v.boolean()
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);

    const webhook = await ctx.db.insert("discordWebhooks", {
      adminId: admin._id,
      webhookUrl: args.webhookUrl,
      webhookName: args.webhookName || "Market Summary",
      enabled: args.enabled,
      createdAt: Date.now(),
      lastSentAt: null
    });

    await ctx.db.insert("adminLogs", {
      adminId: admin._id,
      action: `saveDiscordWebhook(${args.webhookName || "Market Summary"})`,
      timestamp: Date.now()
    });

    return webhook;
  }
});

export const getDiscordWebhooks = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    return ctx.db.query("discordWebhooks").take(50);
  }
});

export const deleteDiscordWebhook = mutation({
  args: {
    webhookId: v.id("discordWebhooks")
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);

    const webhook = await ctx.db.get(args.webhookId);
    if (!webhook) {
      throw new Error("Webhook not found.");
    }

    await ctx.db.delete(args.webhookId);

    await ctx.db.insert("adminLogs", {
      adminId: admin._id,
      action: `deleteDiscordWebhook(${webhook.webhookName})`,
      timestamp: Date.now()
    });

    return { ok: true };
  }
});

export const updateDiscordWebhookStatus = mutation({
  args: {
    webhookId: v.id("discordWebhooks"),
    enabled: v.boolean()
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);

    const webhook = await ctx.db.get(args.webhookId);
    if (!webhook) {
      throw new Error("Webhook not found.");
    }

    await ctx.db.patch(args.webhookId, { enabled: args.enabled });

    await ctx.db.insert("adminLogs", {
      adminId: admin._id,
      action: `updateDiscordWebhookStatus(${webhook.webhookName}, ${args.enabled})`,
      timestamp: Date.now()
    });

    return { ok: true };
  }
});
