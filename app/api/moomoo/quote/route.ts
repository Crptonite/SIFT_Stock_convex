import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { getQuote } from "@/lib/market";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");

  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }

  try {
    const data = await getQuote(symbol.toUpperCase());

    // Finnhub returns 0 for all fields when the symbol is invalid or market is closed with no data
    if (!data.c && !data.pc) {
      return NextResponse.json({ error: `No quote data found for "${symbol}"` }, { status: 404 });
    }

    return NextResponse.json({
      symbol: symbol.toUpperCase(),
      price: data.c,
      change: data.d ?? data.c - data.pc,
      changePercent: data.dp ?? ((data.c - data.pc) / data.pc) * 100,
      high: data.h,
      low: data.l,
      open: data.o,
      previousClose: data.pc,
      timestamp: data.t,
      source: "finnhub"
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Quote fetch failed" },
      { status: 500 }
    );
  }
}
