import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";

async function getUserIdByClerkId(ctx: QueryCtx | MutationCtx, clerkId: string): Promise<Id<"users">> {
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
    .unique();

  if (!user) {
    throw new Error("User profile has not been created.");
  }

  return user._id;
}

// List all projects for current user
export const listProjects = query({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    const userId = await getUserIdByClerkId(ctx, clerkId);
    return await ctx.db
      .query("aiProjects")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(100);
  },
});

// Create a new project
export const createProject = mutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, { clerkId, name, description, color }) => {
    const userId = await getUserIdByClerkId(ctx, clerkId);
    return await ctx.db.insert("aiProjects", {
      userId,
      name: name.trim().slice(0, 80),
      description,
      color,
      createdAt: Date.now(),
    });
  },
});

// Update project
export const updateProject = mutation({
  args: {
    projectId: v.id("aiProjects"),
    clerkId: v.string(),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, { projectId, clerkId, name, description, color }) => {
    const userId = await getUserIdByClerkId(ctx, clerkId);
    const project = await ctx.db.get(projectId);
    if (!project || project.userId !== userId) throw new Error("Project not found.");
    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (name !== undefined) updates.name = name.trim().slice(0, 80);
    if (description !== undefined) updates.description = description;
    if (color !== undefined) updates.color = color;
    await ctx.db.patch(projectId, updates);
    return { ok: true };
  },
});

// Delete project and unassign its conversations
export const deleteProject = mutation({
  args: { projectId: v.id("aiProjects"), clerkId: v.string() },
  handler: async (ctx, { projectId, clerkId }) => {
    const userId = await getUserIdByClerkId(ctx, clerkId);
    const project = await ctx.db.get(projectId);
    if (!project || project.userId !== userId) throw new Error("Project not found.");

    // Unassign all active conversations belonging to this project
    const convos = await ctx.db
      .query("aiConversations")
      .withIndex("by_user_and_status", (q) => q.eq("userId", userId).eq("status", "active"))
      .take(200);

    for (const c of convos) {
      if (c.projectId === projectId) {
        await ctx.db.patch(c._id, { projectId: undefined });
      }
    }

    await ctx.db.delete(projectId);
    return { ok: true };
  },
});

// Assign (or unassign) a conversation to a project
export const assignConversationToProject = mutation({
  args: {
    conversationId: v.id("aiConversations"),
    projectId: v.optional(v.id("aiProjects")),
    clerkId: v.string(),
  },
  handler: async (ctx, { conversationId, projectId, clerkId }) => {
    const userId = await getUserIdByClerkId(ctx, clerkId);
    const convo = await ctx.db.get(conversationId);
    if (!convo || convo.userId !== userId || convo.status === "deleted") {
      throw new Error("Conversation not found.");
    }
    await ctx.db.patch(conversationId, { projectId });
    return { ok: true };
  },
});

// Get conversations for a specific project
export const getConversationsByProject = query({
  args: { projectId: v.id("aiProjects"), clerkId: v.string() },
  handler: async (ctx, { projectId, clerkId }) => {
    const userId = await getUserIdByClerkId(ctx, clerkId);
    const project = await ctx.db.get(projectId);
    if (!project || project.userId !== userId) return [];

    const convos = await ctx.db
      .query("aiConversations")
      .withIndex("by_user_and_status", (q) => q.eq("userId", userId).eq("status", "active"))
      .order("desc")
      .take(200);

    return convos.filter((c) => c.projectId === projectId);
  },
});
