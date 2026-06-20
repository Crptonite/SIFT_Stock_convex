import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { requireAppUser } from "@/lib/convex-server";

type Params = {
  params: Promise<{ positionId: string }>;
};

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { positionId } = await params;
    const { clerkId, convex } = await requireAppUser();

    await convex.mutation(api.researchWorkspace.deletePortfolioPosition, {
      clerkId,
      positionId: positionId as Id<"portfolioPositions">
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete position.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
