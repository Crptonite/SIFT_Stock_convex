import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { symbol, dataType = "QUOTE", active = true } = body as {
    symbol: string;
    dataType?: string;
    active?: boolean;
  };

  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }

  const sym = symbol.toUpperCase();

  // Store subscription in Convex
  try {
    await convex.mutation(api.moomoo.upsertBrokerSubscriptionByClerkId, {
      clerkId: userId,
      symbol: sym,
      dataType,
      active
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update subscription" },
      { status: 500 }
    );
  }

  // When subscribing to QUOTE data, feed symbol into the user's default watchlist
  if (active && dataType === "QUOTE") {
    try {
      const watchlists = await convex.query(api.researchWorkspace.listWatchlists, { clerkId: userId });
      const defaultList = watchlists?.[0];
      if (defaultList) {
        await convex.mutation(api.researchWorkspace.addTickerToWatchlist, {
          clerkId: userId,
          watchlistId: defaultList._id,
          ticker: sym
        });
      }
    } catch {
      // Non-fatal — subscription recorded, watchlist update failed silently
    }
  }

  // Notification
  if (active) {
    try {
      await convex.mutation(api.notifications.createNotification, {
        clerkId: userId,
        type: "alert",
        title: `Subscribed: ${sym} ${dataType}`,
        body: `Now tracking ${sym} ${dataType} push events`,
        link: "/moomoo"
      });
    } catch {
      // Non-fatal
    }
  }

  return NextResponse.json({
    ok: true,
    symbol: sym,
    dataType,
    active,
    message: active ? `Subscribed to ${sym} (${dataType})` : `Unsubscribed from ${sym} (${dataType})`
  });
}
