import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    username: v.optional(v.string()),
    role: v.union(v.literal("user"), v.literal("pro"), v.literal("admin")),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    stripeCustomerId: v.optional(v.string()),
    sentryUserId: v.optional(v.string()),
    walletBalance: v.optional(v.number()),
    usedPriceIds: v.optional(v.array(v.string())),
    createdAt: v.number()
  }).index("by_clerk_id", ["clerkId"]),
  subscriptions: defineTable({
    userId: v.id("users"),
    stripeCustomerId: v.string(),
    stripeSubscriptionId: v.string(),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    status: v.string(),
    currentPeriodEnd: v.optional(v.number()),
    updatedAt: v.number()
  }).index("by_user", ["userId"]),
  payments: defineTable({
    userId: v.id("users"),
    stripeCheckoutSessionId: v.optional(v.string()),
    stripePaymentIntentId: v.optional(v.string()),
    stripeInvoiceId: v.optional(v.string()),
    amount: v.number(),
    currency: v.string(),
    status: v.string(),
    type: v.union(v.literal("subscription"), v.literal("top_up"), v.literal("invoice")),
    createdAt: v.number()
  })
    .index("by_user", ["userId"])
    .index("by_checkout_session", ["stripeCheckoutSessionId"]),
  cashBalances: defineTable({
    userId: v.id("users"),
    balance: v.number(),
    updatedAt: v.number()
  }).index("by_user", ["userId"]),
  usageCredits: defineTable({
    userId: v.id("users"),
    balance: v.number(),
    updatedAt: v.number()
  }).index("by_user", ["userId"]),
  usageLogs: defineTable({
    userId: v.id("users"),
    category: v.union(v.literal("ai"), v.literal("market_data")),
    units: v.number(),
    source: v.string(),
    createdAt: v.number()
  }).index("by_user", ["userId"]),
  errors: defineTable({
    userId: v.optional(v.id("users")),
    sentryEventId: v.string(),
    route: v.optional(v.string()),
    message: v.string(),
    stack: v.optional(v.string()),
    severity: v.string(),
    context: v.optional(v.string()),
    createdAt: v.number()
  }).index("by_sentry_event", ["sentryEventId"]),
  incidents: defineTable({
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
    humanApprovalRequired: v.boolean(),
    createdAt: v.number()
  }).index("by_incident_id", ["incidentId"]),
  watchlists: defineTable({
    userId: v.id("users"),
    name: v.string(),
    tickers: v.array(v.string()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number())
  }).index("by_user", ["userId"]),
  watchlistItems: defineTable({
    userId: v.id("users"),
    watchlistId: v.id("watchlists"),
    ticker: v.string(),
    name: v.optional(v.string()),
    assetType: v.union(v.literal("stock"), v.literal("etf"), v.literal("crypto"), v.literal("other")),
    targetPrice: v.optional(v.number()),
    notes: v.optional(v.string()),
    sortOrder: v.number(),
    addedAt: v.number()
  })
    .index("by_user", ["userId"])
    .index("by_watchlist", ["watchlistId"])
    .index("by_watchlist_and_ticker", ["watchlistId", "ticker"]),
  // NOTE: The legacy `portfolios` table has been removed — `portfolioPositions` is the active table.
  portfolioPositions: defineTable({
    userId: v.id("users"),
    ticker: v.string(),
    name: v.optional(v.string()),
    shares: v.number(),
    averagePrice: v.number(),
    currentPrice: v.optional(v.number()),
    dividendYield: v.optional(v.number()),
    openedAt: v.string(),
    updatedAt: v.number()
  })
    .index("by_user", ["userId"])
    .index("by_user_and_ticker", ["userId", "ticker"]),
  cashMovements: defineTable({
    userId: v.id("users"),
    type: v.union(v.literal("deposit"), v.literal("withdrawal")),
    amount: v.number(),
    status: v.union(v.literal("pending"), v.literal("settled"), v.literal("failed")),
    reference: v.optional(v.string()),
    createdAt: v.number()
  })
    .index("by_user", ["userId"])
    .index("by_reference", ["reference"]),
  alerts: defineTable({
    userId: v.id("users"),
    ticker: v.string(),
    condition: v.string(),
    targetValue: v.number(),
    active: v.boolean(),
    channel: v.array(v.string()),
    alertType: v.optional(
      v.union(v.literal("price"), v.literal("earnings"), v.literal("news"), v.literal("technical"))
    ),
    createdAt: v.optional(v.number())
  }).index("by_user", ["userId"]),
  aiProjects: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  }).index("by_user", ["userId"]),
  aiConversations: defineTable({
    userId: v.id("users"),
    projectId: v.optional(v.id("aiProjects")),
    title: v.string(),
    status: v.union(v.literal("active"), v.literal("archived"), v.literal("deleted")),
    pinned: v.boolean(),
    model: v.string(),
    lastMessagePreview: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number()
  })
    .index("by_user_and_status_and_pinned", ["userId", "status", "pinned"])
    .index("by_user_and_status", ["userId", "status"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["userId", "status"]
    }),
  aiMessages: defineTable({
    userId: v.id("users"),
    conversationId: v.id("aiConversations"),
    role: v.union(v.literal("user"), v.literal("assistant"), v.literal("system")),
    content: v.string(),
    sources: v.array(
      v.object({
        label: v.string(),
        url: v.optional(v.string()),
        detail: v.optional(v.string())
      })
    ),
    followUps: v.array(v.string()),
    createdAt: v.number()
  })
    .index("by_conversation", ["conversationId"])
    .index("by_user", ["userId"])
    .searchIndex("search_content", {
      searchField: "content",
      filterFields: ["userId"]
    }),
  aiResearchMemory: defineTable({
    userId: v.id("users"),
    riskTolerance: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    preferredSectors: v.array(v.string()),
    investmentHorizon: v.optional(v.string()),
    style: v.optional(v.string()),
    notes: v.optional(v.string()),
    updatedAt: v.number()
  }).index("by_user", ["userId"]),
  aiPromptConfigs: defineTable({
    name: v.string(),
    systemPrompt: v.string(),
    model: v.string(),
    temperature: v.number(),
    active: v.boolean(),
    updatedAt: v.number()
  }).index("by_active", ["active"]),
  aiReports: defineTable({
    userId: v.id("users"),
    ticker: v.string(),
    sentiment: v.number(),
    summary: v.string(),
    risks: v.array(v.string()),
    generatedAt: v.number()
  }).index("by_user", ["userId"]),
  adminLogs: defineTable({
    adminId: v.id("users"),
    action: v.string(),
    targetUser: v.optional(v.id("users")),
    timestamp: v.number()
  }).index("by_admin", ["adminId"]),
  stockQuotes: defineTable({
    ticker: v.string(),
    price: v.number(),
    change: v.number(),
    fetchedAt: v.number()
  }).index("by_ticker", ["ticker"]),
  stockNews: defineTable({
    ticker: v.string(),
    headline: v.string(),
    source: v.string(),
    url: v.string(),
    publishedAt: v.string(),
    summary: v.optional(v.string()),
    sentiment: v.optional(v.union(v.literal("bullish"), v.literal("neutral"), v.literal("bearish"))),
    impactScore: v.optional(v.number()),
    analyzedAt: v.optional(v.number())
  }).index("by_ticker", ["ticker"]),
  brokerConnections: defineTable({
    userId: v.id("users"),
    broker: v.union(v.literal("moomoo")),
    environment: v.union(v.literal("SIMULATE"), v.literal("REAL")),
    host: v.string(),
    port: v.number(),
    active: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number()
  }).index("by_user", ["userId"]),
  brokerOrders: defineTable({
    userId: v.id("users"),
    broker: v.union(v.literal("moomoo")),
    symbol: v.string(),
    side: v.string(),
    quantity: v.number(),
    price: v.optional(v.number()),
    orderType: v.string(),
    environment: v.union(v.literal("SIMULATE"), v.literal("REAL")),
    status: v.string(),
    brokerOrderId: v.optional(v.string()),
    createdAt: v.number()
  }).index("by_user", ["userId"]),
  brokerSubscriptions: defineTable({
    userId: v.id("users"),
    broker: v.union(v.literal("moomoo")),
    symbol: v.string(),
    dataType: v.string(),
    active: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number()
  }).index("by_user", ["userId"]),
  trades: defineTable({
    userId: v.id("users"),
    symbol: v.string(),
    side: v.union(v.literal("BUY"), v.literal("SELL")),
    market: v.union(v.literal("SG"), v.literal("HKEX")),
    qty: v.number(),
    price: v.number(),
    timestamp: v.number()
  }).index("by_user", ["userId"]),
  notifications: defineTable({
    userId: v.id("users"),
    type: v.union(v.literal("order"), v.literal("news"), v.literal("alert"), v.literal("system")),
    title: v.string(),
    body: v.string(),
    read: v.boolean(),
    link: v.optional(v.string()),
    createdAt: v.number()
  })
    .index("by_user", ["userId"])
    .index("by_user_read", ["userId", "read"]),
  discordWebhooks: defineTable({
    adminId: v.id("users"),
    webhookUrl: v.string(),
    webhookName: v.string(),
    enabled: v.boolean(),
    createdAt: v.number(),
    lastSentAt: v.optional(v.number())
  }).index("by_admin", ["adminId"])
});
