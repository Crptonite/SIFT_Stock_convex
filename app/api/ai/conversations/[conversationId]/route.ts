import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { requireAppUser } from "@/lib/convex-server";

type Params = {
  params: Promise<{ conversationId: string }>;
};

export async function GET(_request: Request, { params }: Params) {
  try {
    const { conversationId } = await params;
    const { clerkId, convex } = await requireAppUser();
    const data = await convex.query(api.aiChat.getConversation, {
      clerkId,
      conversationId: conversationId as Id<"aiConversations">
    });

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load conversation.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { conversationId } = await params;
    const body = await request.json().catch(() => null);
    const { clerkId, convex } = await requireAppUser();
    const id = conversationId as Id<"aiConversations">;

    if (typeof body?.title === "string") {
      await convex.mutation(api.aiChat.renameConversation, {
        clerkId,
        conversationId: id,
        title: body.title
      });
    }

    if (typeof body?.pinned === "boolean") {
      await convex.mutation(api.aiChat.setConversationPinned, {
        clerkId,
        conversationId: id,
        pinned: body.pinned
      });
    }

    if (["active", "archived", "deleted"].includes(body?.status)) {
      await convex.mutation(api.aiChat.setConversationStatus, {
        clerkId,
        conversationId: id,
        status: body.status
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update conversation.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { conversationId } = await params;
    const { clerkId, convex } = await requireAppUser();

    await convex.mutation(api.aiChat.setConversationStatus, {
      clerkId,
      conversationId: conversationId as Id<"aiConversations">,
      status: "deleted"
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete conversation.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
