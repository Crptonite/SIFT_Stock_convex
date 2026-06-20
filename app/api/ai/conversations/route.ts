import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import { generateConversationTitle } from "@/lib/ai";
import { requireAppUser } from "@/lib/convex-server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const { clerkId, convex } = await requireAppUser();
    const conversations = await convex.query(api.aiChat.listConversations, {
      clerkId,
      status: searchParams.get("status") === "archived" ? "archived" : "active",
      search: searchParams.get("q") ?? undefined,
      limit: 60
    });

    return NextResponse.json({ conversations });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load conversations.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const { clerkId, convex } = await requireAppUser();
    const title = body?.prompt ? await generateConversationTitle(String(body.prompt)) : body?.title;
    const conversationId = await convex.mutation(api.aiChat.createConversation, {
      clerkId,
      title,
      model: body?.model
    });

    return NextResponse.json({ conversationId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create conversation.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
