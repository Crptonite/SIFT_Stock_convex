# Discord Market Data Integration Examples

Examples showing how to collect and format market data for Discord summaries.

## Quick Start: Fetch and Send

```typescript
import { createMarketSummaryMessage, sendDiscordMessage } from "@/lib/discord";

// 1. Fetch your market data
const stocks = await fetchStockData(["NVDA", "TSLA", "SMR", "QUBT"]);
const gainers = await fetchTopGainers(10);
const losers = await fetchTopLosers(10);
const vixData = await fetchVixData();
const earnings = await fetchEarningsCalendar(7); // Next 7 days
const alerts = await fetchActiveAlerts();

// 2. Create Discord message
const message = createMarketSummaryMessage({
  stocks,
  gainers,
  losers,
  vix: vixData.value,
  fearGreedIndex: vixData.fearGreedIndex,
  sentiment: vixData.sentiment,
  earnings,
  alerts
});

// 3. Send to all enabled webhooks
const response = await fetch("/api/discord/market-summary", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.DISCORD_API_KEY,
  },
  body: JSON.stringify({
    stocks,
    gainers,
    losers,
    vix: vixData.value,
    fearGreedIndex: vixData.fearGreedIndex,
    sentiment: vixData.sentiment,
    earnings,
    alerts
  })
});
```

## Data Collection Functions

### Stock Data

```typescript
// Fetch current stock data with technical indicators
async function fetchStockData(symbols: string[]) {
  return Promise.all(
    symbols.map(async (symbol) => {
      const quote = await fetch(`/api/market/quote?symbol=${symbol}`).then(r => r.json());
      const technical = await fetch(`/api/market/technicals?symbol=${symbol}`).then(r => r.json());

      return {
        symbol,
        price: quote.price,
        change: quote.change,
        changePercent: quote.changePercent,
        rsi: technical.rsi,
        macd: technical.macdSignal > technical.macdValue ? "Bearish" : "Bullish",
        volume: formatVolume(quote.volume),
        rvol: quote.volume / quote.avgVolume,
        sma50: quote.price > technical.sma50,
        sma200: quote.price > technical.sma200,
        distFrom52wHigh: ((quote.price - quote.week52High) / quote.week52High) * 100
      };
    })
  );
}

// Helper to format volume (52M, 1.2M, etc.)
function formatVolume(volume: number): string {
  if (volume >= 1_000_000_000) {
    return (volume / 1_000_000_000).toFixed(1) + "B";
  }
  if (volume >= 1_000_000) {
    return (volume / 1_000_000).toFixed(1) + "M";
  }
  if (volume >= 1_000) {
    return (volume / 1_000).toFixed(1) + "K";
  }
  return volume.toString();
}
```

### Top Gainers

```typescript
async function fetchTopGainers(limit: number = 10) {
  const gainers = await fetch("/api/market/gainers?limit=" + limit)
    .then(r => r.json());

  return gainers.map((g: any) => ({
    symbol: g.symbol,
    change: g.change,
    changePercent: g.changePercent
  }));
}
```

### Top Losers

```typescript
async function fetchTopLosers(limit: number = 10) {
  const losers = await fetch("/api/market/losers?limit=" + limit)
    .then(r => r.json());

  return losers.map((l: any) => ({
    symbol: l.symbol,
    change: l.change,
    changePercent: l.changePercent
  }));
}
```

### VIX and Market Sentiment

```typescript
async function fetchVixData() {
  const vix = await fetch("/api/market/vix").then(r => r.json());
  const fearGreed = await fetch("/api/market/fear-greed").then(r => r.json());

  let sentiment: "Fear" | "Neutral" | "Greed" = "Neutral";
  if (fearGreed.index < 35) sentiment = "Fear";
  else if (fearGreed.index > 65) sentiment = "Greed";

  return {
    value: vix.value,
    fearGreedIndex: fearGreed.index,
    sentiment
  };
}
```

### Earnings Calendar

```typescript
async function fetchEarningsCalendar(daysAhead: number = 7) {
  const now = new Date();
  const startDate = now.toISOString().split('T')[0];
  
  const futureDate = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
  const endDate = futureDate.toISOString().split('T')[0];

  const earnings = await fetch(
    `/api/market/earnings?startDate=${startDate}&endDate=${endDate}`
  ).then(r => r.json());

  return earnings.map((e: any) => ({
    symbol: e.symbol,
    date: e.date,
    time: e.time || undefined,
    eps: e.eps || undefined,
    revenue: e.revenue || undefined
  }));
}
```

### Active Alerts

```typescript
async function fetchActiveAlerts() {
  // Your alert calculation logic
  const alerts = [];

  // 52-week highs
  const new52wHighs = await fetch("/api/market/52w-highs")
    .then(r => r.json());
  
  new52wHighs.slice(0, 5).forEach((stock: any) => {
    alerts.push({
      symbol: stock.symbol,
      type: "52w_high" as const,
      value: "Near ATH"
    });
  });

  // RSI oversold stocks
  const oversold = await fetch("/api/market/oversold?rsi=30")
    .then(r => r.json());
  
  oversold.slice(0, 5).forEach((stock: any) => {
    alerts.push({
      symbol: stock.symbol,
      type: "rsi_oversold" as const,
      value: `RSI: ${stock.rsi}`
    });
  });

  // Volume spikes
  const volumeSpikes = await fetch("/api/market/volume-spikes")
    .then(r => r.json());
  
  volumeSpikes.slice(0, 5).forEach((stock: any) => {
    alerts.push({
      symbol: stock.symbol,
      type: "volume_spike" as const,
      value: `${stock.rvol.toFixed(1)}x avg`
    });
  });

  return alerts;
}
```

## Integration with Existing API Routes

If you already have market data endpoints, adapt them:

### Example: Using /api/market/quote

```typescript
// Your existing endpoint: GET /api/market/quote?symbol=NVDA
// Response: { price: 875.5, change: 12.35, ... }

async function fetchStockDataFromExisting(symbols: string[]) {
  return Promise.all(
    symbols.map(async (symbol) => {
      const quote = await fetch(`/api/market/quote?symbol=${symbol}`)
        .then(r => r.json());

      return {
        symbol,
        price: quote.price,
        change: quote.change,
        changePercent: quote.changePercent,
        volume: quote.volume.toLocaleString(),
        rsi: quote.indicators?.rsi,
        macd: quote.indicators?.macd,
        sma50: quote.price > quote.sma50,
        sma200: quote.price > quote.sma200,
        distFrom52wHigh: quote.distFrom52wHigh
      };
    })
  );
}
```

## Scheduled Daily Summary (Convex Cron)

Create `convex/crons.ts`:

```typescript
import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";

const sendDailyMarketSummary = internalAction({
  args: {},
  handler: async (ctx, args) => {
    try {
      // 1. Fetch all market data
      const stocks = await fetchStockDataForCron([
        "NVDA", "TSLA", "SMR", "QUBT", "MSTR"
      ]);
      const gainers = await fetchTopGainersForCron(10);
      const losers = await fetchTopLosersForCron(10);
      const vixData = await fetchVixDataForCron();
      const earnings = await fetchEarningsForCron(7);
      const alerts = await fetchAlertsForCron();

      // 2. Send to Discord
      const response = await fetch(
        `${process.env.HOSTING_URL}/api/discord/market-summary`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": process.env.DISCORD_API_KEY!,
          },
          body: JSON.stringify({
            stocks,
            gainers,
            losers,
            vix: vixData.value,
            fearGreedIndex: vixData.fearGreedIndex,
            sentiment: vixData.sentiment,
            earnings,
            alerts
          }),
        }
      );

      const result = await response.json();
      
      if (result.success) {
        console.log(`Market summary sent to ${result.sentTo} webhooks`);
      } else {
        console.error("Failed to send market summary:", result.error);
      }
    } catch (error) {
      console.error("Market summary cron failed:", error);
    }
  },
});

const crons = cronJobs();

// Run daily at 8 AM EST (13 UTC in June, 12 UTC in winter)
crons.cron(
  "daily market summary",
  "0 13 * * 1-5", // Weekdays at 1 PM UTC
  internal.crons.sendDailyMarketSummary,
  {}
);

// Run at market open (9:30 AM EST = 13:30 UTC)
crons.cron(
  "market open summary",
  "30 13 * * 1-5",
  internal.crons.sendDailyMarketSummary,
  {}
);

// Run at market close (4 PM EST = 21 UTC)
crons.cron(
  "market close summary",
  "0 21 * * 1-5",
  internal.crons.sendDailyMarketSummary,
  {}
);

export default crons;
```

### Cron Helper Functions

```typescript
async function fetchStockDataForCron(symbols: string[]) {
  // Must use fetch() in Convex actions
  // Cannot use ctx.db directly
  const results = [];

  for (const symbol of symbols) {
    try {
      const response = await fetch(
        `${process.env.HOSTING_URL}/api/market/quote?symbol=${symbol}`,
        {
          headers: {
            "x-api-key": process.env.MARKET_DATA_API_KEY,
          },
        }
      );
      
      if (!response.ok) continue;
      
      const quote = await response.json();
      
      results.push({
        symbol,
        price: quote.price,
        change: quote.change,
        changePercent: quote.changePercent,
        rsi: quote.rsi,
        macd: quote.macd,
        volume: formatVolume(quote.volume),
        rvol: quote.rvol,
        sma50: quote.sma50Above,
        sma200: quote.sma200Above,
        distFrom52wHigh: quote.distFrom52wHigh
      });
    } catch (error) {
      console.error(`Failed to fetch ${symbol}:`, error);
    }
  }

  return results;
}

function formatVolume(volume: number): string {
  if (volume >= 1_000_000_000) return (volume / 1_000_000_000).toFixed(1) + "B";
  if (volume >= 1_000_000) return (volume / 1_000_000).toFixed(1) + "M";
  if (volume >= 1_000) return (volume / 1_000).toFixed(1) + "K";
  return volume.toString();
}

async function fetchTopGainersForCron(limit: number) {
  const response = await fetch(
    `${process.env.HOSTING_URL}/api/market/gainers?limit=${limit}`
  );
  return response.json();
}

async function fetchTopLosersForCron(limit: number) {
  const response = await fetch(
    `${process.env.HOSTING_URL}/api/market/losers?limit=${limit}`
  );
  return response.json();
}

async function fetchVixDataForCron() {
  const vixResponse = await fetch(`${process.env.HOSTING_URL}/api/market/vix`);
  const vix = await vixResponse.json();

  const fgResponse = await fetch(
    `${process.env.HOSTING_URL}/api/market/fear-greed`
  );
  const fg = await fgResponse.json();

  let sentiment: "Fear" | "Neutral" | "Greed" = "Neutral";
  if (fg.index < 35) sentiment = "Fear";
  else if (fg.index > 65) sentiment = "Greed";

  return {
    value: vix.value,
    fearGreedIndex: fg.index,
    sentiment
  };
}

async function fetchEarningsForCron(daysAhead: number) {
  const now = new Date();
  const startDate = now.toISOString().split('T')[0];
  const futureDate = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
  const endDate = futureDate.toISOString().split('T')[0];

  const response = await fetch(
    `${process.env.HOSTING_URL}/api/market/earnings?` +
    `startDate=${startDate}&endDate=${endDate}`
  );
  return response.json();
}

async function fetchAlertsForCron() {
  const alerts = [];

  // Get 52-week highs
  const highsResponse = await fetch(
    `${process.env.HOSTING_URL}/api/market/52w-highs?limit=5`
  );
  const highs = await highsResponse.json();
  highs.forEach((stock: any) => {
    alerts.push({
      symbol: stock.symbol,
      type: "52w_high" as const,
      value: "Near ATH"
    });
  });

  // Get oversold stocks
  const oversoldResponse = await fetch(
    `${process.env.HOSTING_URL}/api/market/oversold?rsi=30`
  );
  const oversold = await oversoldResponse.json();
  oversold.slice(0, 5).forEach((stock: any) => {
    alerts.push({
      symbol: stock.symbol,
      type: "rsi_oversold" as const,
      value: `RSI: ${stock.rsi}`
    });
  });

  return alerts;
}
```

## Manual Trigger Example

Create an endpoint to manually send market summary:

```typescript
// app/api/discord/send-now/route.ts

import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get("x-api-key");
    if (apiKey !== process.env.ADMIN_API_KEY) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch all market data
    const stocks = await fetchStockDataFromApi([
      "NVDA", "TSLA", "SMR", "QUBT"
    ]);
    const gainers = await fetchTopGainersFromApi(10);
    const losers = await fetchTopLosersFromApi(10);
    const vixData = await fetchVixFromApi();
    const earnings = await fetchEarningsFromApi(7);
    const alerts = await fetchAlertsFromApi();

    // Send to Discord
    const response = await fetch(
      `${process.env.HOSTING_URL}/api/discord/market-summary`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.DISCORD_API_KEY!,
        },
        body: JSON.stringify({
          stocks,
          gainers,
          losers,
          vix: vixData.value,
          fearGreedIndex: vixData.fearGreedIndex,
          sentiment: vixData.sentiment,
          earnings,
          alerts
        }),
      }
    );

    const result = await response.json();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Manual send error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
```

Usage:
```bash
curl -X POST http://localhost:3000/api/discord/send-now \
  -H "x-api-key: your-admin-key"
```

## Testing Strategy

### Test 1: Single Stock

```typescript
await fetch("/api/discord/market-summary", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.DISCORD_API_KEY,
  },
  body: JSON.stringify({
    stocks: [{
      symbol: "NVDA",
      price: 875.5,
      change: 12.35,
      changePercent: 1.43,
      rsi: 64,
      macd: "Bullish",
      volume: "52M",
      rvol: 1.8,
      sma50: true,
      sma200: true,
      distFrom52wHigh: -4
    }]
  })
});
```

### Test 2: Complete Summary

```typescript
await fetch("/api/discord/market-summary", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.DISCORD_API_KEY,
  },
  body: JSON.stringify({
    stocks: [...],
    gainers: [...],
    losers: [...],
    vix: 18.5,
    fearGreedIndex: 65,
    sentiment: "Greed",
    earnings: [...],
    alerts: [...]
  })
});
```

### Test 3: Minimal Data

```typescript
await fetch("/api/discord/market-summary", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.DISCORD_API_KEY,
  },
  body: JSON.stringify({
    gainers: [
      { symbol: "SMR", change: 5.2, changePercent: 8.5 }
    ]
  })
});
```

## Error Handling

```typescript
async function sendMarketSummaryWithRetry(
  data: any,
  maxRetries: number = 3
) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch("/api/discord/market-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.DISCORD_API_KEY,
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json();
        console.log(`Sent to ${result.sentTo} webhooks`);
        return result;
      }

      if (response.status === 401) {
        throw new Error("Invalid API key");
      }

      // Retry on server errors
      if (response.status >= 500) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        continue;
      }

      throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      console.warn(`Attempt ${i + 1} failed, retrying...`);
    }
  }
}
```

## Environment Variables

```bash
# .env.local
DISCORD_API_KEY=your-strong-random-key
HOSTING_URL=http://localhost:3000  # or production URL
MARKET_DATA_API_KEY=your-market-api-key
ADMIN_API_KEY=your-admin-key

# Convex
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
```

## Summary

1. Create data fetching functions for your market sources
2. Create Discord message using `createMarketSummaryMessage()`
3. Send via POST to `/api/discord/market-summary`
4. Set up crons.ts for scheduled sends
5. Monitor Discord for message delivery
6. Add error handling and retries as needed
