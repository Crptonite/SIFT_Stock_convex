import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { requireAppUser } from "@/lib/convex-server";

type Params = {
  params: Promise<{ watchlistId: string }>;
};

export async function POST(request: Request, { params }: Params) {
  try {
    const { watchlistId } = await params;
    const body = await request.json().catch(() => null);
    const { clerkId, convex } = await requireAppUser();

    await convex.mutation(api.researchWorkspace.addWatchlistItem, {
      clerkId,
      watchlistId: watchlistId as Id<"watchlists">,
      ticker: String(body?.ticker ?? ""),
      name: body?.name ? String(body.name) : undefined,
      assetType: ["stock", "etf", "crypto", "other"].includes(body?.assetType) ? body.assetType : "stock",
      targetPrice: Number.isFinite(Number(body?.targetPrice)) ? Number(body.targetPrice) : undefined,
      notes: body?.notes ? String(body.notes) : undefined
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to add watchlist item.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const { watchlistId } = await params;
    const { searchParams } = new URL(request.url);
    const { clerkId, convex } = await requireAppUser();

    await convex.mutation(api.researchWorkspace.removeWatchlistItem, {
      clerkId,
      watchlistId: watchlistId as Id<"watchlists">,
      ticker: searchParams.get("ticker") ?? ""
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to remove watchlist item.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
