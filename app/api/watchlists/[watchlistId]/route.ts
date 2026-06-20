import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { requireAppUser } from "@/lib/convex-server";

type Params = {
  params: Promise<{ watchlistId: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { watchlistId } = await params;
    const body = await request.json().catch(() => null);
    const { clerkId, convex } = await requireAppUser();

    await convex.mutation(api.researchWorkspace.renameWatchlist, {
      clerkId,
      watchlistId: watchlistId as Id<"watchlists">,
      name: String(body?.name ?? "Watchlist")
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update watchlist.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { watchlistId } = await params;
    const { clerkId, convex } = await requireAppUser();

    await convex.mutation(api.researchWorkspace.deleteWatchlist, {
      clerkId,
      watchlistId: watchlistId as Id<"watchlists">
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete watchlist.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
