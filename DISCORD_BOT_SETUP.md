# Discord Bot Setup Guide

This guide will help you set up and run the SIFT Stock Discord bot.

## Available Commands

The bot provides the following slash commands:

### `/quote [symbol]`
Get real-time stock quote with price, change, and volume.
```
/quote NVDA
```

### `/chart [symbol] [interval?]`
Get chart data with OHLCV candles.
- Intervals: 1m, 5m, 15m, 1h, 1d, 1w
```
/chart TSLA 1d
/chart SPY 1h
```

### `/search [query]`
Search for stocks by name or symbol.
```
/search nvidia
/search tesla
```

### `/market-summary`
Get daily market summary with top gainers, losers, and market indicators.
```
/market-summary
```

### `/portfolio`
View your portfolio summary, total value, and top positions.
Requires authentication.
```
/portfolio
```

### `/watchlist`
Manage your watchlist with subcommands:
- `view` - View all watchlists
- `add [symbol]` - Add a stock to watchlist
- `remove [symbol]` - Remove a stock from watchlist

```
/watchlist view
/watchlist add NVDA
/watchlist remove TSLA
```

### `/help`
Show all available commands.
```
/help
```

## Setup Steps

### 1. Create a Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name (e.g., "SIFT Stock Bot")
3. Go to the "Bot" section and click "Add Bot"
4. Under TOKEN, click "Copy" - this is your `DISCORD_BOT_TOKEN`
5. Go to "OAuth2" → "URL Generator"
6. Select scopes: `bot`
7. Select permissions: `applications.commands`, `send_messages`, `embed_links`, `read_message_history`
8. Copy the generated URL and open it to add the bot to your server

### 2. Get Your Bot Token and IDs

From the Bot page:
- **DISCORD_BOT_TOKEN**: Under "TOKEN", click Copy

From the General Information page:
- **DISCORD_CLIENT_ID**: Application ID (shown at the top)

To get your server ID:
- Enable Developer Mode in Discord (User Settings → Advanced → Developer Mode)
- Right-click your server and select "Copy Server ID"
- This is your **DISCORD_GUILD_ID** (optional, but recommended for development)

### 3. Set Environment Variables

Create or update your `.env.local` file:

```env
# Discord Bot Configuration
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here
DISCORD_GUILD_ID=your_guild_id_here  # Optional, for faster command registration

# API Configuration
DISCORD_API_KEY=your_api_key_here
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

### 4. Install Dependencies

```bash
npm install
```

This will install discord.js and all other required packages.

### 5. Run the Bot

The bot can be run in two ways:

#### Option A: Using ts-node (Recommended for development)
```bash
npx ts-node app/scripts/discord-bot-runner.ts
```

#### Option B: Compile and run
```bash
# Compile TypeScript
npx tsc

# Run the compiled bot
node app/scripts/discord-bot-runner.js
```

#### Option C: Add npm script
Add this to `package.json`:
```json
"scripts": {
  "bot": "ts-node app/scripts/discord-bot-runner.ts"
}
```

Then run:
```bash
npm run bot
```

### 6. Verify the Bot is Running

When the bot starts successfully, you should see:
```
🤖 Initializing Discord Bot...
Loaded commands will be registered with Discord

Discord bot connected
Registered X guild commands
✅ Bot is online and ready!

Available commands:
  /quote - Get stock quote
  /chart - Get chart data
  ...
```

### 7. Test Commands in Discord

Go to your Discord server and try:
```
/help
/quote NVDA
/market-summary
```

## Troubleshooting

### "DISCORD_BOT_TOKEN is not set"
- Make sure you have a `.env.local` file in the root directory
- Verify the token is correctly copied from Discord Developer Portal
- Check that the environment variable name is exactly `DISCORD_BOT_TOKEN`

### "Invalid token" error
- Go to Discord Developer Portal → Bot → Reset TOKEN
- Copy the new token and update `.env.local`

### Commands not showing up in Discord
- Ensure the bot has the `applications.commands` permission
- If using `DISCORD_GUILD_ID`, guild commands should appear instantly
- If not using `DISCORD_GUILD_ID`, global commands can take up to 1 hour to appear
- Try refreshing Discord (Ctrl+R)

### "Could not fetch quote" / API errors
- Make sure your Next.js API server is running (`npm run dev`)
- Check that `NEXT_PUBLIC_API_BASE_URL` points to your running server
- Verify the API key in `DISCORD_API_KEY` is correct

### Bot doesn't respond
- Check the console output for errors
- Verify the bot has permission to send messages in your server
- Try using `/help` to test if the bot is listening

## File Structure

```
app/
├── discord/
│   └── commands/
│       ├── quote.ts          # /quote command
│       ├── chart.ts          # /chart command
│       ├── search.ts         # /search command
│       ├── market-summary.ts # /market-summary command
│       ├── portfolio.ts      # /portfolio command
│       ├── watchlist.ts      # /watchlist command
│       └── help.ts           # /help command
└── scripts/
    ├── discord-bot.js        # Setup verification script
    └── discord-bot-runner.ts # Main bot startup script

lib/
├── discord.ts       # Discord webhook utilities (existing)
├── discord-bot.ts   # Bot client initialization
└── discord-commands.ts # Command loader and registration
```

## Running Alongside the Web App

You can run both the web app and Discord bot simultaneously:

**Terminal 1:**
```bash
npm run dev
```

**Terminal 2:**
```bash
npm run bot
```

Both will use the same database and API.

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_BOT_TOKEN` | ✅ Yes | Bot token from Discord Developer Portal |
| `DISCORD_CLIENT_ID` | ✅ Yes | Application ID from Discord Developer Portal |
| `DISCORD_GUILD_ID` | ❌ No | Server ID for faster command registration |
| `DISCORD_API_KEY` | ❌ No | API key for market data endpoints |
| `NEXT_PUBLIC_API_BASE_URL` | ❌ No | API base URL (defaults to http://localhost:3000) |

## Additional Resources

- [Discord.js Documentation](https://discord.js.org/)
- [Discord Developer Portal](https://discord.com/developers/applications)
- [Creating Commands](https://discordjs.guide/slash-commands/creating-commands.html)
- [SIFT Stock Bot Code](./app/discord/commands)
