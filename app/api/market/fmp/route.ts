import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");
  if (!path) return NextResponse.json({ error: "path required" }, { status: 400 });

  const apiKey = process.env.FMP_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "FMP_API_KEY not configured", hint: "Add FMP_API_KEY to your .env.local file" }, { status: 503 });
  }

  const separator = path.includes("?") ? "&" : "?";
  const url = `https://financialmodelingprep.com${path}${separator}apikey=${apiKey}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 300 }, // 5 min cache
    });
    if (!res.ok) {
      return NextResponse.json({ error: `FMP returned ${res.status}` }, { status: res.status });
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: "FMP fetch failed" }, { status: 502 });
  }
}
