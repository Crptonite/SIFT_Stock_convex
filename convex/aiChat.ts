import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";

const sourceValidator = v.object({
  label: v.string(),
  url: v.optional(v.string()),
  detail: v.optional(v.string())
});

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

async function assertConversationOwner(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  conversationId: Id<"aiConversations">
) {
  const conversation = await ctx.db.get(conversationId);

  if (!conversation || conversation.userId !== userId || conversation.status === "deleted") {
    throw new Error("Conversation not found.");
  }

  return conversation;
}

export const listConversations = query({
  args: {
    clerkId: v.string(),
    status: v.optional(v.union(v.literal("active"), v.literal("archived"))),
    search: v.optional(v.string()),
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const status = args.status ?? "active";
    const limit = Math.min(args.limit ?? 40, 80);
    const search = args.search?.trim();

    if (search) {
      return await ctx.db
        .query("aiConversations")
        .withSearchIndex("search_title", (q) => q.search("title", search).eq("userId", userId).eq("status", status))
        .take(limit);
    }

    const pinned = await ctx.db
      .query("aiConversations")
      .withIndex("by_user_and_status_and_pinned", (q) => q.eq("userId", userId).eq("status", status).eq("pinned", true))
      .order("desc")
      .take(limit);

    const regular = await ctx.db
      .query("aiConversations")
      .withIndex("by_user_and_status_and_pinned", (q) => q.eq("userId", userId).eq("status", status).eq("pinned", false))
      .order("desc")
      .take(limit);

    return [...pinned, ...regular]
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)
      .slice(0, limit);
  }
});

export const getConversation = query({
  args: {
    clerkId: v.string(),
    conversationId: v.id("aiConversations")
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const conversation = await assertConversationOwner(ctx, userId, args.conversationId);
    const messages = await ctx.db
      .query("aiMessages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .take(80);

    return { conversation, messages };
  }
});

export const createConversation = mutation({
  args: {
    clerkId: v.string(),
    title: v.optional(v.string()),
    model: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const now = Date.now();

    return await ctx.db.insert("aiConversations", {
      userId,
      title: args.title?.trim() || "New research chat",
      status: "active",
      pinned: false,
      model: args.model ?? "gpt-4.1-mini",
      createdAt: now,
      updatedAt: now
    });
  }
});

export const addMessage = mutation({
  args: {
    clerkId: v.string(),
    conversationId: v.id("aiConversations"),
    role: v.union(v.literal("user"), v.literal("assistant"), v.literal("system")),
    content: v.string(),
    sources: v.optional(v.array(sourceValidator)),
    followUps: v.optional(v.array(v.string()))
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    await assertConversationOwner(ctx, userId, args.conversationId);
    const now = Date.now();
    const preview = args.content.trim().slice(0, 160);

    const messageId = await ctx.db.insert("aiMessages", {
      userId,
      conversationId: args.conversationId,
      role: args.role,
      content: args.content,
      sources: args.sources ?? [],
      followUps: args.followUps ?? [],
      createdAt: now
    });

    await ctx.db.patch(args.conversationId, {
      lastMessagePreview: preview,
      updatedAt: now
    });

    return messageId;
  }
});

export const renameConversation = mutation({
  args: {
    clerkId: v.string(),
    conversationId: v.id("aiConversations"),
    title: v.string()
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    await assertConversationOwner(ctx, userId, args.conversationId);
    await ctx.db.patch(args.conversationId, {
      title: args.title.trim().slice(0, 80) || "Untitled chat",
      updatedAt: Date.now()
    });
    return { ok: true };
  }
});

export const setConversationPinned = mutation({
  args: {
    clerkId: v.string(),
    conversationId: v.id("aiConversations"),
    pinned: v.boolean()
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    await assertConversationOwner(ctx, userId, args.conversationId);
    await ctx.db.patch(args.conversationId, { pinned: args.pinned, updatedAt: Date.now() });
    return { ok: true };
  }
});

export const setConversationStatus = mutation({
  args: {
    clerkId: v.string(),
    conversationId: v.id("aiConversations"),
    status: v.union(v.literal("active"), v.literal("archived"), v.literal("deleted"))
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    await assertConversationOwner(ctx, userId, args.conversationId);
    await ctx.db.patch(args.conversationId, { status: args.status, pinned: false, updatedAt: Date.now() });
    return { ok: true };
  }
});

export const getResearchMemory = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    return await ctx.db
      .query("aiResearchMemory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  }
});

export const upsertResearchMemory = mutation({
  args: {
    clerkId: v.string(),
    riskTolerance: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    preferredSectors: v.array(v.string()),
    investmentHorizon: v.optional(v.string()),
    style: v.optional(v.string()),
    notes: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdByClerkId(ctx, args.clerkId);
    const existing = await ctx.db
      .query("aiResearchMemory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    const payload = {
      userId,
      riskTolerance: args.riskTolerance,
      preferredSectors: args.preferredSectors.map((sector) => sector.trim()).filter(Boolean).slice(0, 12),
      investmentHorizon: args.investmentHorizon,
      style: args.style,
      notes: args.notes,
      updatedAt: Date.now()
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("aiResearchMemory", payload);
  }
});
