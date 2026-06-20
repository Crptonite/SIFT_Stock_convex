# Discord Market Summary Integration Guide

Complete guide for setting up and using the Discord market summary feature in SIFT Stock.

## Overview

The Discord integration allows you to automatically send daily market summaries, technical analysis, and alerts to Discord channels via webhooks. This includes:

- 📈 Daily market data (stocks, RSI, MACD, SMA, volume)
- 🔥 Top gainers and losers
- 📊 Market indicators (VIX, Fear & Greed Index)
- 📰 Upcoming earnings calendar
- 🚨 Active alerts (52-week highs, RSI oversold, volume spikes)

## Files Created

### Core Library

**`lib/discord.ts`**
- Discord API utilities
- Message and embed builders
- Webhook validation
- Market summary formatting

**`components/admin/discord-webhook-manager.tsx`**
- Admin UI for managing webhooks
- Add/delete/enable/disable webhooks
- Test webhook connections
- Display saved webhooks

**`app/(admin)/admin/discord/page.tsx`**
- Admin dashboard page for Discord settings

### API Endpoints

**`app/api/discord/test/route.ts`**
- POST: Test a webhook connection
- Sends a test message to verify the webhook is working

**`app/api/discord/market-summary/route.ts`**
- POST: Send market summary to all enabled webhooks
- GET: Preview sample market summary message
- Requires API key for security

### Database

**`convex/schema.ts` (updated)**
- New `discordWebhooks` table
- Stores webhook URLs, names, and status

**`convex/admin.ts` (updated)**
- `saveDiscordWebhook()` - Save webhook configuration
- `getDiscordWebhooks()` - List all webhooks
- `deleteDiscordWebhook()` - Delete webhook
- `updateDiscordWebhookStatus()` - Enable/disable webhook

## Setup Instructions

### 1. Create Discord Webhook

**Step 1: Open Discord Server Settings**
- Right-click server name → "Server Settings"

**Step 2: Go to Integrations**
- Left sidebar → "Integrations"
- Click "Webhooks"

**Step 3: Create New Webhook**
- Click "New Webhook"
- Give it a name (e.g., "SIFT Market Bot")
- Select the channel for market summaries
- Click "Copy Webhook URL"

**Step 4: Save Webhook URL**
- Keep the URL safe (it contains authentication tokens)
- Never share publicly

### 2. Add Webhook to SIFT

1. Sign in as admin
2. Go to `/admin/discord` (or navigate: Admin → Discord Integration)
3. Paste webhook URL
4. Enter webhook name (e.g., "Main Market Channel")
5. Click "Test Webhook" to verify it works
6. Click "Add Webhook"

### 3. Configure Environment Variables

Add to `.env.local`:

```bash
# Discord API security key (use strong random string)
DISCORD_API_KEY=your-random-api-key-here
```

Use this when calling the market summary endpoint.

### 4. Deploy Schema

```bash
npx convex deploy
```

## Usage

### Manual Market Summary

Send a market summary immediately:

```bash
curl -X POST http://localhost:3000/api/discord/market-summary \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{
    "stocks": [
      {
        "symbol": "NVDA",
        "price": 875.5,
        "change": 12.35,
        "changePercent": 1.43,
        "rsi": 64,
        "macd": "Bullish",
        "volume": "52M",
        "rvol": 1.8,
        "sma50": true,
        "sma200": true,
        "distFrom52wHigh": -4
      }
    ],
    "gainers": [
      { "symbol": "SMR", "change": 5.2, "changePercent": 8.5 }
    ],
    "losers": [
      { "symbol": "META", "change": -4.3, "changePercent": -2.1 }
    ],
    "vix": 18.5,
    "fearGreedIndex": 65,
    "sentiment": "Greed",
    "earnings": [
      {
        "symbol": "MSFT",
        "date": "2026-06-19",
        "time": "4:30 PM EST",
        "eps": 2.93,
        "revenue": 61.2
      }
    ],
    "alerts": [
      { "symbol": "NVDA", "type": "52w_high", "value": "Near ATH" }
    ]
  }'
```

### Scheduled Daily Summary

Create a Convex cron job in `convex/crons.ts`:

```typescript
import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";

const sendMarketSummary = internalAction({
  args: {},
  handler: async (ctx, args) => {
    // 1. Fetch market data from your data sources
    const marketData = await fetchMarketData();

    // 2. Send to Discord
    const response = await fetch(
      `${process.env.HOSTING_URL}/api/discord/market-summary`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.DISCORD_API_KEY,
        },
        body: JSON.stringify(marketData),
      }
    );

    const result = await response.json();
    console.log("Market summary sent:", result);
  },
});

const crons = cronJobs();

// Send market summary daily at 8 AM
crons.cron(
  "daily market summary",
  "0 8 * * *", // Every day at 8:00 AM
  internal.crons.sendMarketSummary,
  {}
);

export default crons;
```

### Test Webhook

Visit in browser or use curl:

```bash
curl -X POST http://localhost:3000/api/discord/test \
  -H "Content-Type: application/json" \
  -d '{
    "webhookUrl": "https://discord.com/api/webhooks/...",
    "webhookName": "Market Summary"
  }'
```

## API Reference

### POST /api/discord/test

Test a Discord webhook connection.

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "webhookUrl": "https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN",
  "webhookName": "Market Summary"
}
```

**Response:**
```json
{
  "success": true
}
```

### POST /api/discord/market-summary

Send market summary to all enabled webhooks.

**Headers:**
```
Content-Type: application/json
x-api-key: your-api-key
```

**Body:**
```json
{
  "stocks": [
    {
      "symbol": "NVDA",
      "price": 875.5,
      "change": 12.35,
      "changePercent": 1.43,
      "rsi": 64,
      "macd": "Bullish",
      "volume": "52M",
      "rvol": 1.8,
      "sma50": true,
      "sma200": true,
      "distFrom52wHigh": -4
    }
  ],
  "gainers": [
    {
      "symbol": "SMR",
      "change": 5.2,
      "changePercent": 8.5
    }
  ],
  "losers": [
    {
      "symbol": "META",
      "change": -4.3,
      "changePercent": -2.1
    }
  ],
  "vix": 18.5,
  "fearGreedIndex": 65,
  "sentiment": "Greed",
  "earnings": [
    {
      "symbol": "MSFT",
      "date": "2026-06-19",
      "time": "4:30 PM EST",
      "eps": 2.93,
      "revenue": 61.2
    }
  ],
  "alerts": [
    {
      "symbol": "NVDA",
      "type": "52w_high",
      "value": "Near ATH"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "sentTo": 3,
  "failed": 0,
  "total": 3
}
```

### GET /api/discord/market-summary

View sample market summary (testing only).

**Headers:**
```
x-api-key: your-api-key
```

**Response:**
```json
{
  "success": true,
  "message": { ... },
  "note": "This is a test response. To send to webhooks, use POST."
}
```

## Library Functions

### `sendDiscordMessage(webhookUrl, message)`

Send a message to a Discord webhook.

```typescript
import { sendDiscordMessage } from "@/lib/discord";

const result = await sendDiscordMessage(webhookUrl, {
  content: "Market Alert",
  embeds: [{ ... }]
});
```

**Returns:**
```typescript
{ success: true } | { success: false, error: string }
```

### `isValidDiscordWebhookUrl(url)`

Validate webhook URL format.

```typescript
import { isValidDiscordWebhookUrl } from "@/lib/discord";

if (isValidDiscordWebhookUrl(url)) {
  // Valid webhook URL
}
```

### `createMarketSummaryEmbed(stocks)`

Create an embed with stock data.

```typescript
import { createMarketSummaryEmbed } from "@/lib/discord";

const embed = createMarketSummaryEmbed([
  {
    symbol: "NVDA",
    price: 875.5,
    change: 12.35,
    changePercent: 1.43,
    rsi: 64,
    // ...
  }
]);
```

### `createTopGainersEmbed(gainers)`

Create embed for top gainers.

```typescript
import { createTopGainersEmbed } from "@/lib/discord";

const embed = createTopGainersEmbed([
  { symbol: "SMR", change: 5.2, changePercent: 8.5 }
]);
```

### `createTopLosersEmbed(losers)`

Create embed for top losers.

### `createMarketIndicatorEmbed(vix, fearGreedIndex, sentiment)`

Create embed for VIX and fear/greed index.

```typescript
import { createMarketIndicatorEmbed } from "@/lib/discord";

const embed = createMarketIndicatorEmbed(18.5, 65, "Greed");
```

### `createEarningsEmbed(earnings)`

Create embed for earnings calendar.

### `createAlertsEmbed(alerts)`

Create embed for active alerts.

### `createMarketSummaryMessage(data)`

Create complete Discord message with multiple embeds.

```typescript
import { createMarketSummaryMessage } from "@/lib/discord";

const message = createMarketSummaryMessage({
  stocks: [...],
  gainers: [...],
  losers: [...],
  vix: 18.5,
  fearGreedIndex: 65,
  sentiment: "Greed",
  earnings: [...],
  alerts: [...]
});
```

## Data Types

### Stock Data

```typescript
{
  symbol: string,        // e.g., "NVDA"
  price: number,        // Current price
  change: number,       // Change in dollars
  changePercent: number, // Change in percentage
  rsi?: number,         // RSI 0-100
  macd?: "Bullish" | "Bearish" | "Neutral",
  volume: string,       // e.g., "52M"
  rvol?: number,        // Relative volume (e.g., 1.8)
  sma50?: boolean,      // Above 50-day SMA
  sma200?: boolean,     // Above 200-day SMA
  distFrom52wHigh?: number // Distance from 52-week high (-4%)
}
```

### Gainer/Loser

```typescript
{
  symbol: string,
  change: number,
  changePercent: number
}
```

### Earnings Event

```typescript
{
  symbol: string,
  date: string,           // "2026-06-19"
  time?: string,          // "4:30 PM EST"
  eps?: number,           // Earnings per share
  revenue?: number        // Revenue in billions
}
```

### Alert

```typescript
{
  symbol: string,
  type: "52w_high" | "rsi_oversold" | "volume_spike" | "earnings",
  value: string           // e.g., "Near ATH", "RSI < 30"
}
```

## Security Considerations

1. **Keep Webhook URLs Secret**
   - Store in environment variables or secure database
   - Never commit to version control
   - Regenerate if compromised

2. **API Key Protection**
   - Use strong random key: `DISCORD_API_KEY`
   - Rotate periodically
   - Only store in secure environment variables

3. **Rate Limiting**
   - Discord has rate limits (~10 requests per 10 seconds)
   - Space out message sends if multiple webhooks
   - Implement retry logic with backoff

4. **URL Validation**
   - Always validate webhook URLs before saving
   - Use `isValidDiscordWebhookUrl()` helper
   - Test before enabling

## Troubleshooting

### "Invalid Discord webhook URL format"
- Check URL format: `https://discord.com/api/webhooks/{id}/{token}`
- Ensure full URL is copied (including token)
- Don't modify the URL

### "Test message sent but doesn't appear in Discord"
- Check webhook is pointing to correct channel
- Verify bot has permissions to post in that channel
- Check Discord server notification settings

### Webhook "401 Unauthorized"
- Webhook URL may be invalid or expired
- Regenerate webhook in Discord settings
- Update URL in SIFT

### "No enabled webhooks found"
- Add at least one webhook in `/admin/discord`
- Ensure webhook is enabled (toggle switch)
- Check database for `discordWebhooks` table

### Messages not sending in scheduled job
- Verify `DISCORD_API_KEY` matches in API call
- Check cron job is configured correctly
- Review server logs for errors
- Ensure Convex is deployed with new schema

## Best Practices

1. **Test First**
   - Always test webhook before scheduling
   - Use test endpoint to verify data format
   - Monitor first few scheduled sends

2. **Schedule Wisely**
   - Send during market hours (9:30 AM - 4 PM EST)
   - Avoid overlap with other alerts
   - Consider timezone of your users

3. **Keep Data Fresh**
   - Fetch latest data immediately before sending
   - Don't cache market data between sends
   - Update timestamps in messages

4. **Monitor Delivery**
   - Check Discord for message arrival
   - Review admin logs for failures
   - Set up monitoring for API errors

5. **Maintain Webhooks**
   - Review and clean up old/unused webhooks
   - Keep descriptions updated
   - Document which channels get which summaries

## Future Enhancements

- [ ] Custom message scheduling per webhook
- [ ] Multiple templates (detailed, simple, alerts-only)
- [ ] Market condition triggers (VIX > 30, gap ups, etc.)
- [ ] User subscription to specific alerts
- [ ] Message history and replay
- [ ] Webhook health monitoring
- [ ] Delivery status notifications
- [ ] Rate limiting and backoff logic

## Example Implementations

### Daily 8 AM Market Summary

See "Scheduled Daily Summary" section above.

### Alert on Extreme VIX

```typescript
const sendMarketAlert = internalAction({
  args: { vix: v.number() },
  handler: async (ctx, args) => {
    if (args.vix > 30) {
      await fetch(`${process.env.HOSTING_URL}/api/discord/market-summary`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.DISCORD_API_KEY,
        },
        body: JSON.stringify({
          vix: args.vix,
          fearGreedIndex: 20,
          sentiment: "Fear",
          alerts: [
            {
              symbol: "VIX",
              type: "alerts" as const,
              value: `Extreme volatility: VIX at ${args.vix}`,
            },
          ],
        }),
      });
    }
  },
});
```

### Multiple Webhooks per Channel Type

Store webhook type in database:

```typescript
interface DiscordWebhook {
  webhookUrl: string;
  type: "market_summary" | "earnings" | "alerts";
  enabled: boolean;
}
```

Filter by type before sending:

```typescript
const marketWebhooks = webhooks.filter(w => w.type === "market_summary");
```

## Support

For issues or questions:
1. Check webhook URL format
2. Test webhook connection
3. Review server logs
4. Check Discord permissions
5. Verify environment variables
