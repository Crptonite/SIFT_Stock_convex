import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getQuote } from "@/lib/market";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const symbolsParam = searchParams.get("symbols");
  if (!symbolsParam) return NextResponse.json({ error: "symbols param required" }, { status: 400 });

  const symbols = symbolsParam
    .split(",")
    .map(s => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 50);

  const results = await Promise.allSettled(
    symbols.map(async symbol => ({ symbol, quote: await getQuote(symbol) }))
  );

  const data: Record<string, unknown> = {};
  for (const r of results) {
    if (r.status === "fulfilled") {
      data[r.value.symbol] = r.value.quote;
    }
  }

  return NextResponse.json({ data });
}
