/**
 * Discord Integration Library
 * Handles sending market data and summaries to Discord webhooks
 */

export type EmbedColor = number;

export interface DiscordEmbed {
  title?: string;
  description?: string;
  url?: string;
  color?: EmbedColor;
  fields?: Array<{
    name: string;
    value: string;
    inline?: boolean;
  }>;
  author?: {
    name: string;
    icon_url?: string;
  };
  image?: {
    url: string;
  };
  thumbnail?: {
    url: string;
  };
  footer?: {
    text: string;
    icon_url?: string;
  };
  timestamp?: string;
}

export interface DiscordMessage {
  content?: string;
  embeds?: DiscordEmbed[];
  username?: string;
  avatar_url?: string;
}

/**
 * Send a message to a Discord webhook
 */
export async function sendDiscordMessage(
  webhookUrl: string,
  message: DiscordMessage
): Promise<{ success: boolean; error?: string }> {
  if (!webhookUrl) {
    return { success: false, error: "Discord webhook URL is required" };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      const error = await response.text();
      return {
        success: false,
        error: `Discord API error: ${response.status} - ${error}`,
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Validate a Discord webhook URL format
 */
export function isValidDiscordWebhookUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return (
      urlObj.hostname === "discord.com" &&
      urlObj.pathname.includes("/api/webhooks/")
    );
  } catch {
    return false;
  }
}

/**
 * Extract webhook ID and token from URL
 */
export function parseDiscordWebhookUrl(url: string): {
  id: string;
  token: string;
} | null {
  try {
    const match = url.match(/\/api\/webhooks\/(\d+)\/([\w-]+)/);
    if (match) {
      return { id: match[1], token: match[2] };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Create a color value from hex string
 */
export function hexToDecimal(hex: string): number {
  return parseInt(hex.replace("#", ""), 16);
}

/**
 * Create an embed with market data
 */
export function createMarketSummaryEmbed(
  stocks: Array<{
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
    rsi?: number;
    macd?: "Bullish" | "Bearish" | "Neutral";
    volume: string;
    rvol?: number;
    sma50?: boolean;
    sma200?: boolean;
    distFrom52wHigh?: number;
  }>
): DiscordEmbed {
  const fields = stocks.map((stock) => {
    let value = `Price: $${stock.price.toFixed(2)}\n`;
    value += `Change: ${stock.changePercent > 0 ? "📈" : "📉"} ${stock.changePercent.toFixed(2)}%\n`;

    if (stock.rsi !== undefined) {
      value += `RSI: ${stock.rsi.toFixed(1)}\n`;
    }
    if (stock.macd) {
      value += `MACD: ${stock.macd}\n`;
    }
    value += `Volume: ${stock.volume}\n`;
    if (stock.rvol !== undefined) {
      value += `RVOL: ${stock.rvol.toFixed(2)}x\n`;
    }

    const smaStatus = [];
    if (stock.sma50) smaStatus.push("50 SMA ✓");
    if (stock.sma200) smaStatus.push("200 SMA ✓");
    if (smaStatus.length > 0) {
      value += `Above: ${smaStatus.join(", ")}\n`;
    }

    if (stock.distFrom52wHigh !== undefined) {
      value += `52W High: ${stock.distFrom52wHigh > 0 ? "+" : ""}${stock.distFrom52wHigh}%`;
    }

    return {
      name: stock.symbol,
      value: value.trim(),
      inline: true,
    };
  });

  return {
    title: "📈 Daily Market Summary",
    description: `Market overview for ${new Date().toLocaleDateString()}`,
    color: hexToDecimal("#C0A47B"),
    fields,
    footer: {
      text: "SIFT Stock • Market Data",
      icon_url: "https://via.placeholder.com/32",
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Create an embed for top gainers
 */
export function createTopGainersEmbed(
  gainers: Array<{ symbol: string; change: number; changePercent: number }>
): DiscordEmbed {
  return {
    title: "🔥 Top Gainers",
    color: hexToDecimal("#22C55E"),
    fields: gainers.slice(0, 10).map((gainer) => ({
      name: gainer.symbol,
      value: `+${gainer.changePercent.toFixed(2)}% (${gainer.change > 0 ? "+" : ""}$${gainer.change.toFixed(2)})`,
      inline: true,
    })),
    footer: {
      text: "Last 24h",
    },
  };
}

/**
 * Create an embed for top losers
 */
export function createTopLosersEmbed(
  losers: Array<{ symbol: string; change: number; changePercent: number }>
): DiscordEmbed {
  return {
    title: "🔻 Top Losers",
    color: hexToDecimal("#EF4444"),
    fields: losers.slice(0, 10).map((loser) => ({
      name: loser.symbol,
      value: `${loser.changePercent.toFixed(2)}% ($${loser.change.toFixed(2)})`,
      inline: true,
    })),
    footer: {
      text: "Last 24h",
    },
  };
}

/**
 * Create an embed for VIX and fear index
 */
export function createMarketIndicatorEmbed(
  vix: number,
  fearGreedIndex: number,
  sentiment: "Fear" | "Neutral" | "Greed"
): DiscordEmbed {
  const sentimentEmoji = sentiment === "Fear" ? "😨" : sentiment === "Greed" ? "🤑" : "😐";

  return {
    title: "📊 Market Indicators",
    color: hexToDecimal("#3B82F6"),
    fields: [
      {
        name: "⚡ VIX (Volatility Index)",
        value: vix.toFixed(2),
        inline: true,
      },
      {
        name: `${sentimentEmoji} Fear & Greed Index`,
        value: `${fearGreedIndex.toFixed(1)} - ${sentiment}`,
        inline: true,
      },
    ],
    footer: {
      text: "Real-time market sentiment",
    },
  };
}

/**
 * Create an embed for earnings calendar
 */
export function createEarningsEmbed(
  earnings: Array<{
    symbol: string;
    date: string;
    time?: string;
    eps?: number;
    revenue?: number;
  }>
): DiscordEmbed {
  return {
    title: "📰 Upcoming Earnings",
    color: hexToDecimal("#8B5CF6"),
    fields: earnings.slice(0, 8).map((earning) => ({
      name: earning.symbol,
      value: `${earning.date}${earning.time ? ` at ${earning.time}` : ""}${
        earning.eps ? `\nEPS: $${earning.eps.toFixed(2)}` : ""
      }`,
      inline: true,
    })),
    footer: {
      text: "Next 7 days",
    },
  };
}

/**
 * Create an embed for alerts
 */
export function createAlertsEmbed(
  alerts: Array<{
    symbol: string;
    type: "52w_high" | "rsi_oversold" | "volume_spike" | "earnings";
    value: string;
  }>
): DiscordEmbed {
  const alertsByType = {
    "52w_high": "🚨 52-Week High",
    "rsi_oversold": "🚨 RSI Oversold",
    "volume_spike": "⚡ Volume Spike",
    "earnings": "📰 Earnings Alert",
  };

  const grouped = alerts.reduce(
    (acc, alert) => {
      const type = alert.type;
      if (!acc[type]) acc[type] = [];
      acc[type].push(alert.symbol);
      return acc;
    },
    {} as Record<string, string[]>
  );

  const fields = Object.entries(grouped).map(([type, symbols]) => ({
    name: alertsByType[type as keyof typeof alertsByType],
    value: symbols.slice(0, 10).join(", "),
    inline: false,
  }));

  return {
    title: "🚨 Active Alerts",
    color: hexToDecimal("#F59E0B"),
    fields,
    footer: {
      text: "Action needed",
    },
  };
}

/**
 * Create a complete market summary message
 */
export function createMarketSummaryMessage(data: {
  stocks?: Array<{
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
    rsi?: number;
    macd?: "Bullish" | "Bearish" | "Neutral";
    volume: string;
    rvol?: number;
    sma50?: boolean;
    sma200?: boolean;
    distFrom52wHigh?: number;
  }>;
  gainers?: Array<{ symbol: string; change: number; changePercent: number }>;
  losers?: Array<{ symbol: string; change: number; changePercent: number }>;
  vix?: number;
  fearGreedIndex?: number;
  sentiment?: "Fear" | "Neutral" | "Greed";
  earnings?: Array<{
    symbol: string;
    date: string;
    time?: string;
    eps?: number;
    revenue?: number;
  }>;
  alerts?: Array<{
    symbol: string;
    type: "52w_high" | "rsi_oversold" | "volume_spike" | "earnings";
    value: string;
  }>;
}): DiscordMessage {
  const embeds: DiscordEmbed[] = [];

  if (data.stocks && data.stocks.length > 0) {
    embeds.push(createMarketSummaryEmbed(data.stocks));
  }

  if (data.gainers && data.gainers.length > 0) {
    embeds.push(createTopGainersEmbed(data.gainers));
  }

  if (data.losers && data.losers.length > 0) {
    embeds.push(createTopLosersEmbed(data.losers));
  }

  if (data.vix !== undefined || data.fearGreedIndex !== undefined) {
    embeds.push(
      createMarketIndicatorEmbed(
        data.vix ?? 0,
        data.fearGreedIndex ?? 0,
        data.sentiment ?? "Neutral"
      )
    );
  }

  if (data.earnings && data.earnings.length > 0) {
    embeds.push(createEarningsEmbed(data.earnings));
  }

  if (data.alerts && data.alerts.length > 0) {
    embeds.push(createAlertsEmbed(data.alerts));
  }

  return {
    content: "📊 **Daily Market Summary**",
    embeds,
    username: "SIFT Market Bot",
    avatar_url: "https://via.placeholder.com/128",
  };
}
