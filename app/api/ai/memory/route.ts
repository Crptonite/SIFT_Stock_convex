import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import { requireAppUser } from "@/lib/convex-server";

export async function GET() {
  try {
    const { clerkId, convex } = await requireAppUser();
    const memory = await convex.query(api.aiChat.getResearchMemory, { clerkId });
    return NextResponse.json({ memory });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load research memory.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const { clerkId, convex } = await requireAppUser();

    await convex.mutation(api.aiChat.upsertResearchMemory, {
      clerkId,
      riskTolerance: ["low", "medium", "high"].includes(body?.riskTolerance) ? body.riskTolerance : undefined,
      preferredSectors: Array.isArray(body?.preferredSectors) ? body.preferredSectors.map(String) : [],
      investmentHorizon: body?.investmentHorizon ? String(body.investmentHorizon) : undefined,
      style: body?.style ? String(body.style) : undefined,
      notes: body?.notes ? String(body.notes) : undefined
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save research memory.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
