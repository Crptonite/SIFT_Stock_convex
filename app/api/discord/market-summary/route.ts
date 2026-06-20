import { NextRequest, NextResponse } from "next/server";
import { sendDiscordMessage, createMarketSummaryMessage } from "@/lib/discord";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * Send market summary to all enabled Discord webhooks
 * POST /api/discord/market-summary
 *
 * Body: {
 *   stocks: [...],
 *   gainers: [...],
 *   losers: [...],
 *   vix: number,
 *   fearGreedIndex: number,
 *   sentiment: "Fear" | "Neutral" | "Greed",
 *   earnings: [...],
 *   alerts: [...]
 * }
 */
export async function POST(req: NextRequest) {
  try {
    // Verify API key
    const apiKey = req.headers.get("x-api-key");
    if (apiKey !== process.env.DISCORD_API_KEY) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const marketData = await req.json();

    // Validate market data
    if (!marketData.stocks && !marketData.gainers && !marketData.losers) {
      return NextResponse.json(
        {
          success: false,
          error: "At least one data type (stocks, gainers, losers) is required",
        },
        { status: 400 }
      );
    }

    // Create message
    const message = createMarketSummaryMessage(marketData);

    // Get all enabled webhooks using typed generated API
    let webhooks: Awaited<ReturnType<typeof convex.query<typeof api.admin.getDiscordWebhooks>>> = [];
    try {
      webhooks = await convex.query(api.admin.getDiscordWebhooks, {});
    } catch (error) {
      console.warn("Could not fetch webhooks from Convex:", error);
    }

    // Filter enabled webhooks
    const enabledWebhooks = webhooks.filter((w) => w.enabled);

    if (enabledWebhooks.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No enabled webhooks found",
          sentTo: 0,
        },
        { status: 400 }
      );
    }

    // Send to all webhooks
    const results = await Promise.allSettled(
      enabledWebhooks.map((webhook) =>
        sendDiscordMessage(webhook.webhookUrl, message)
      )
    );

    const successCount = results.filter(
      (r) => r.status === "fulfilled" && r.value.success
    ).length;
    const failedCount = results.length - successCount;

    return NextResponse.json({
      success: true,
      sentTo: successCount,
      failed: failedCount,
      total: results.length,
    });
  } catch (error) {
    console.error("Discord market summary error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to send a sample market summary
 * Useful for testing
 */
export async function GET(req: NextRequest) {
  try {
    // Check for test API key
    const apiKey = req.headers.get("x-api-key");
    if (apiKey !== process.env.DISCORD_API_KEY) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Sample market data
    const sampleData = {
      stocks: [
        {
          symbol: "NVDA",
          price: 875.5,
          change: 12.35,
          changePercent: 1.43,
          rsi: 64,
          macd: "Bullish" as const,
          volume: "52M",
          rvol: 1.8,
          sma50: true,
          sma200: true,
          distFrom52wHigh: -4,
        },
        {
          symbol: "TSLA",
          price: 245.3,
          change: -8.2,
          changePercent: -3.24,
          rsi: 42,
          macd: "Bearish" as const,
          volume: "38M",
          rvol: 1.2,
          sma50: false,
          sma200: true,
          distFrom52wHigh: -12,
        },
      ],
      gainers: [
        { symbol: "SMR", change: 5.2, changePercent: 8.5 },
        { symbol: "QUBT", change: 3.1, changePercent: 6.2 },
        { symbol: "MRNA", change: 2.8, changePercent: 5.1 },
      ],
      losers: [
        { symbol: "META", change: -4.3, changePercent: -2.1 },
        { symbol: "AAPL", change: -3.5, changePercent: -1.8 },
      ],
      vix: 18.5,
      fearGreedIndex: 65,
      sentiment: "Greed" as const,
      earnings: [
        {
          symbol: "MSFT",
          date: "2026-06-19",
          time: "4:30 PM EST",
          eps: 2.93,
          revenue: 61.2,
        },
        {
          symbol: "GOOG",
          date: "2026-06-20",
          time: "4:30 PM EST",
          eps: 1.85,
          revenue: 88.3,
        },
      ],
      alerts: [
        { symbol: "NVDA", type: "52w_high" as const, value: "Near ATH" },
        {
          symbol: "RSP",
          type: "rsi_oversold" as const,
          value: "RSI < 30",
        },
        {
          symbol: "TSLA",
          type: "volume_spike" as const,
          value: "2x average",
        },
      ],
    };

    // Create and send message
    const message = createMarketSummaryMessage(sampleData);

    // For test, just return the message
    return NextResponse.json({
      success: true,
      message,
      note: "This is a test response. To send to webhooks, use POST.",
    });
  } catch (error) {
    console.error("Discord sample error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
