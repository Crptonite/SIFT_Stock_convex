import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const recordError = mutation({
  args: {
    userId: v.optional(v.id("users")),
    sentryEventId: v.string(),
    route: v.optional(v.string()),
    message: v.string(),
    stack: v.optional(v.string()),
    severity: v.string(),
    context: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("errors", { ...args, createdAt: Date.now() });
  }
});

export const createIncident = mutation({
  args: {
    incidentId: v.string(),
    severity: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("critical")),
    confidence: v.number(),
    rootCause: v.string(),
    affectedServices: v.array(v.string()),
    affectedUsersEstimate: v.number(),
    deploymentCorrelation: v.boolean(),
    recommendedActions: v.array(v.string()),
    rollbackRequired: v.boolean(),
    riskLevel: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    similarIncidents: v.array(v.string()),
    humanApprovalRequired: v.boolean()
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("incidents", { ...args, createdAt: Date.now() });
  }
});
