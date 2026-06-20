import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { sendDiscordMessage, isValidDiscordWebhookUrl } from "@/lib/discord";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { webhookUrl, webhookName } = await req.json();

    if (!webhookUrl) {
      return NextResponse.json(
        { success: false, error: "Webhook URL is required" },
        { status: 400 }
      );
    }

    if (!isValidDiscordWebhookUrl(webhookUrl)) {
      return NextResponse.json(
        { success: false, error: "Invalid Discord webhook URL format" },
        { status: 400 }
      );
    }

    const result = await sendDiscordMessage(webhookUrl, {
      content: `🧪 **Test Message from SIFT Stock**`,
      embeds: [
        {
          title: "Webhook Connection Successful",
          description: `Your Discord webhook "${webhookName}" is working correctly!`,
          color: parseInt("22C55E", 16), // Green
          fields: [
            {
              name: "Status",
              value: "✓ Connected",
              inline: true,
            },
            {
              name: "Time",
              value: new Date().toLocaleString(),
              inline: true,
            },
          ],
          footer: {
            text: "SIFT Market Bot",
          },
          timestamp: new Date().toISOString(),
        },
      ],
    });

    if (result.success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Discord test error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
