import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getCurrentUserByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
  }
});

export const upsertUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    username: v.optional(v.string())
    // role and plan are intentionally omitted — callers cannot self-assign privileges.
    // New users always start as role:"user" plan:"free".
    // Role/plan changes must go through the admin-guarded updateUserRole / updateUserPlan mutations.
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existing) {
      // Only update identity fields — never touch role or plan here.
      await ctx.db.patch(existing._id, {
        email: args.email,
        username: args.username
      });
      return existing._id;
    }

    return ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      username: args.username,
      role: "user",
      plan: "free",
      createdAt: Date.now()
    });
  }
});
