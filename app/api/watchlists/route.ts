import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import { requireAppUser } from "@/lib/convex-server";

export async function GET() {
  try {
    const { clerkId, convex } = await requireAppUser();
    const watchlists = await convex.query(api.researchWorkspace.listWatchlists, { clerkId });
    return NextResponse.json({ watchlists });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load watchlists.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const { clerkId, convex } = await requireAppUser();
    const watchlistId = await convex.mutation(api.researchWorkspace.createWatchlist, {
      clerkId,
      name: String(body?.name ?? "Research watchlist")
    });

    return NextResponse.json({ watchlistId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create watchlist.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
