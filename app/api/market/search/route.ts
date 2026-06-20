import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { searchStocks } from "@/lib/market";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  try {
    const data = await searchStocks(query);
    return NextResponse.json({
      query,
      results: data.result.slice(0, 8)
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to search stocks." },
      { status: 500 }
    );
  }
}
