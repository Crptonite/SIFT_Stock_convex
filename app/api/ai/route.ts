import { NextResponse } from "next/server";

import { getAiResponse } from "@/lib/ai";
import { getQuote } from "@/lib/market";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body?.prompt) {
    return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
  }

  try {
    const quote =
      body.symbol && typeof body.symbol === "string"
        ? await getQuote(body.symbol).then((data) => ({ price: data.c, changePercent: data.dp }))
        : undefined;

    const answer = await getAiResponse({
      prompt: body.prompt,
      symbol: body.symbol,
      quote,
      mode: body.mode
    });

    return NextResponse.json({
      ok: true,
      answer
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate AI response." },
      { status: 500 }
    );
  }
}
