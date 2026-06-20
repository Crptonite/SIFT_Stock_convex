import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import { getQuote } from "@/lib/market";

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

  const { symbol, side, quantity, orderType, price } = body as {
    symbol: string;
    side: "BUY" | "SELL";
    quantity: number;
    orderType: "MARKET" | "LIMIT";
    price?: number;
  };

  if (!symbol || !side || !quantity || !orderType) {
    return NextResponse.json({ error: "Missing required fields: symbol, side, quantity, orderType" }, { status: 400 });
  }

  if (!["BUY", "SELL"].includes(side)) {
    return NextResponse.json({ error: "side must be BUY or SELL" }, { status: 400 });
  }

  if (quantity <= 0) {
    return NextResponse.json({ error: "quantity must be positive" }, { status: 400 });
  }

  if (orderType === "LIMIT" && (!price || price <= 0)) {
    return NextResponse.json({ error: "LIMIT orders require a positive price" }, { status: 400 });
  }

  const environment = (process.env.MOOMOO_DEFAULT_TRD_ENV ?? "SIMULATE") as "SIMULATE" | "REAL";

  // Resolve fill price
  let fillPrice = price;
  if (orderType === "MARKET") {
    try {
      const quote = await getQuote(symbol.toUpperCase());
      fillPrice = quote.c || undefined;
    } catch {
      // proceed without fill price
    }
  }

  // Record the order in Convex (simulate immediate fill for paper trading)
  const status = environment === "SIMULATE" ? "FILLED" : "SUBMITTED";

  try {
    await convex.mutation(api.moomoo.recordBrokerOrderByClerkId, {
      clerkId: userId,
      symbol: symbol.toUpperCase(),
      side,
      quantity,
      price: fillPrice,
      orderType,
      environment,
      status
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to record order" },
      { status: 500 }
    );
  }

  // Create a notification
  try {
    const priceStr = fillPrice ? ` @ $${fillPrice.toFixed(2)}` : "";
    await convex.mutation(api.notifications.createNotification, {
      clerkId: userId,
      type: "order",
      title: `Order ${status}: ${side} ${quantity} ${symbol.toUpperCase()}`,
      body: `${orderType} order${priceStr} — ${environment} mode`,
      link: "/moomoo"
    });
  } catch {
    // Non-fatal: order was already recorded
  }

  return NextResponse.json({
    ok: true,
    message: `${environment} order ${status.toLowerCase()}: ${side} ${quantity} ${symbol.toUpperCase()}${fillPrice ? ` @ $${fillPrice.toFixed(2)}` : ""}`,
    symbol: symbol.toUpperCase(),
    side,
    quantity,
    orderType,
    price: fillPrice,
    environment,
    status
  });
}
