import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { getCandles } from "@/lib/market";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");
  const resolution = searchParams.get("resolution") ?? "5";

  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }

  try {
    const data = await getCandles(symbol, resolution);
    return NextResponse.json({ symbol, resolution, data });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load candle data." },
      { status: 500 }
    );
  }
}
