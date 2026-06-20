import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);

  return NextResponse.json({
    ok: true,
    message: "Use this route to forward curated frontend issue reports into Sentry and Convex.",
    received: Boolean(body)
  });
}
