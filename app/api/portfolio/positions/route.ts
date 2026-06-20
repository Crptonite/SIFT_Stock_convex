import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import { requireAppUser } from "@/lib/convex-server";

export async function GET() {
  try {
    const { clerkId, convex } = await requireAppUser();
    const portfolio = await convex.query(api.researchWorkspace.listPortfolio, { clerkId });
    return NextResponse.json(portfolio);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load portfolio.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const { clerkId, convex } = await requireAppUser();
    const positionId = await convex.mutation(api.researchWorkspace.upsertPortfolioPosition, {
      clerkId,
      ticker: String(body?.ticker ?? ""),
      name: body?.name ? String(body.name) : undefined,
      shares: Number(body?.shares ?? 0),
      averagePrice: Number(body?.averagePrice ?? 0),
      currentPrice: Number.isFinite(Number(body?.currentPrice)) ? Number(body.currentPrice) : undefined,
      dividendYield: Number.isFinite(Number(body?.dividendYield)) ? Number(body.dividendYield) : undefined,
      openedAt: body?.openedAt ? String(body.openedAt) : undefined
    });

    return NextResponse.json({ positionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save position.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
