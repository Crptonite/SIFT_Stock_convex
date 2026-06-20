import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { MutationCtx, QueryCtx } from "./_generated/server";

async function getUserIdByClerkId(ctx: QueryCtx | MutationCtx, clerkId: string) {
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
    .unique();

  if (!user) {
    throw new Error("User profile has not been created.");
  }

  return user._id;
}

function normalizeTicker(ticker: string) {
  return ticker.trim().toUpperCase().slice(0, 16);
}

export const listWatchlists = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const watchlists = await ctx.db
      .query("watchlists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(30);

    const result = [];

    for (const watchlist of watchlists) {
      const items = await ctx.db
        .query("watchlistItems")
        .withIndex("by_watchlist", (q) => q.eq("watchlistId", watchlist._id))
        .take(100);

      result.push({
        ...watchlist,
        items: items.sort((a, b) => a.sortOrder - b.sortOrder || a.ticker.localeCompare(b.ticker))
      });
    }

    return result.sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt));
  }
});

export const createWatchlist = mutation({
  args: { clerkId: v.string(), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const now = Date.now();

    return await ctx.db.insert("watchlists", {
      userId,
      name: args.name.trim().slice(0, 80) || "New watchlist",
      tickers: [],
      createdAt: now,
      updatedAt: now
    });
  }
});

export const renameWatchlist = mutation({
  args: { clerkId: v.string(), watchlistId: v.id("watchlists"), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const watchlist = await ctx.db.get(args.watchlistId);

    if (!watchlist || watchlist.userId !== userId) {
      throw new Error("Watchlist not found.");
    }

    await ctx.db.patch(args.watchlistId, {
      name: args.name.trim().slice(0, 80) || "Watchlist",
      updatedAt: Date.now()
    });

    return { ok: true };
  }
});

export const deleteWatchlist = mutation({
  args: { clerkId: v.string(), watchlistId: v.id("watchlists") },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const watchlist = await ctx.db.get(args.watchlistId);

    if (!watchlist || watchlist.userId !== userId) {
      throw new Error("Watchlist not found.");
    }

    // Delete all items in batches — avoids the 100-item hard limit
    let cursor: string | null = null;
    do {
      const page = await ctx.db
        .query("watchlistItems")
        .withIndex("by_watchlist", (q) => q.eq("watchlistId", args.watchlistId))
        .paginate({ numItems: 100, cursor });
      await Promise.all(page.page.map((item) => ctx.db.delete(item._id)));
      cursor = page.isDone ? null : page.continueCursor;
    } while (cursor !== null);

    await ctx.db.delete(args.watchlistId);
    return { ok: true };
  }
});

export const addWatchlistItem = mutation({
  args: {
    clerkId: v.string(),
    watchlistId: v.id("watchlists"),
    ticker: v.string(),
    name: v.optional(v.string()),
    assetType: v.optional(v.union(v.literal("stock"), v.literal("etf"), v.literal("crypto"), v.literal("other"))),
    targetPrice: v.optional(v.number()),
    notes: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const watchlist = await ctx.db.get(args.watchlistId);

    if (!watchlist || watchlist.userId !== userId) {
      throw new Error("Watchlist not found.");
    }

    const ticker = normalizeTicker(args.ticker);
    if (!ticker) {
      throw new Error("Ticker is required.");
    }

    const existing = await ctx.db
      .query("watchlistItems")
      .withIndex("by_watchlist_and_ticker", (q) => q.eq("watchlistId", args.watchlistId).eq("ticker", ticker))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        assetType: args.assetType ?? existing.assetType,
        targetPrice: args.targetPrice,
        notes: args.notes
      });
    } else {
      const itemCount = await ctx.db
        .query("watchlistItems")
        .withIndex("by_watchlist", (q) => q.eq("watchlistId", args.watchlistId))
        .take(100);

      await ctx.db.insert("watchlistItems", {
        userId,
        watchlistId: args.watchlistId,
        ticker,
        name: args.name,
        assetType: args.assetType ?? "stock",
        targetPrice: args.targetPrice,
        notes: args.notes,
        sortOrder: itemCount.length,
        addedAt: Date.now()
      });
    }

    const tickers = Array.from(new Set([...watchlist.tickers, ticker]));
    await ctx.db.patch(args.watchlistId, { tickers, updatedAt: Date.now() });
    return { ok: true };
  }
});

export const removeWatchlistItem = mutation({
  args: { clerkId: v.string(), watchlistId: v.id("watchlists"), ticker: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const watchlist = await ctx.db.get(args.watchlistId);

    if (!watchlist || watchlist.userId !== userId) {
      throw new Error("Watchlist not found.");
    }

    const ticker = normalizeTicker(args.ticker);
    const existing = await ctx.db
      .query("watchlistItems")
      .withIndex("by_watchlist_and_ticker", (q) => q.eq("watchlistId", args.watchlistId).eq("ticker", ticker))
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
    }

    await ctx.db.patch(args.watchlistId, {
      tickers: watchlist.tickers.filter((item) => item !== ticker),
      updatedAt: Date.now()
    });

    return { ok: true };
  }
});

export const addTickerToWatchlist = mutation({
  args: { clerkId: v.string(), watchlistId: v.id("watchlists"), ticker: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const watchlist = await ctx.db.get(args.watchlistId);
    if (!watchlist || watchlist.userId !== userId) throw new Error("Watchlist not found");
    const ticker = args.ticker.toUpperCase();
    if (watchlist.tickers.includes(ticker)) return { ok: true, alreadyPresent: true };
    await ctx.db.patch(args.watchlistId, {
      tickers: [...watchlist.tickers, ticker],
      updatedAt: Date.now()
    });
    return { ok: true, alreadyPresent: false };
  }
});

export const listPortfolio = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const positions = await ctx.db
      .query("portfolioPositions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(100);

    const totalCost = positions.reduce((sum, position) => sum + position.shares * position.averagePrice, 0);
    const marketValue = positions.reduce(
      (sum, position) => sum + position.shares * (position.currentPrice ?? position.averagePrice),
      0
    );
    const dividendIncome = positions.reduce(
      (sum, position) =>
        sum + position.shares * (position.currentPrice ?? position.averagePrice) * ((position.dividendYield ?? 0) / 100),
      0
    );

    return {
      positions: positions.sort((a, b) => b.updatedAt - a.updatedAt),
      summary: {
        totalCost,
        marketValue,
        unrealizedGain: marketValue - totalCost,
        unrealizedGainPercent: totalCost > 0 ? ((marketValue - totalCost) / totalCost) * 100 : 0,
        estimatedAnnualDividends: dividendIncome
      }
    };
  }
});

export const upsertPortfolioPosition = mutation({
  args: {
    clerkId: v.string(),
    ticker: v.string(),
    name: v.optional(v.string()),
    shares: v.number(),
    averagePrice: v.number(),
    currentPrice: v.optional(v.number()),
    dividendYield: v.optional(v.number()),
    openedAt: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const ticker = normalizeTicker(args.ticker);

    if (!ticker || args.shares <= 0 || args.averagePrice <= 0) {
      throw new Error("Ticker, shares, and average price are required.");
    }

    const existing = await ctx.db
      .query("portfolioPositions")
      .withIndex("by_user_and_ticker", (q) => q.eq("userId", userId).eq("ticker", ticker))
      .unique();

    const payload = {
      userId,
      ticker,
      name: args.name,
      shares: args.shares,
      averagePrice: args.averagePrice,
      currentPrice: args.currentPrice,
      dividendYield: args.dividendYield,
      openedAt: args.openedAt ?? new Date().toISOString().slice(0, 10),
      updatedAt: Date.now()
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("portfolioPositions", payload);
  }
});

export const deletePortfolioPosition = mutation({
  args: { clerkId: v.string(), positionId: v.id("portfolioPositions") },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const position = await ctx.db.get(args.positionId);

    if (!position || position.userId !== userId) {
      throw new Error("Position not found.");
    }

    await ctx.db.delete(args.positionId);
    return { ok: true };
  }
});
