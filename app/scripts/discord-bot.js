/**
 * Discord Bot Startup Script
 * Run with: node app/scripts/discord-bot.js
 *
 * Required environment variables:
 * - DISCORD_BOT_TOKEN: Your Discord bot token
 * - DISCORD_CLIENT_ID: Your Discord application client ID
 * - DISCORD_GUILD_ID: (Optional) Guild ID for faster command registration
 * - DISCORD_API_KEY: API key for market data endpoints
 * - NEXT_PUBLIC_API_BASE_URL: Base URL for API calls (e.g., http://localhost:3000)
 */

require("dotenv").config();

// For TypeScript support, we need to use tsx or ts-node
// But since this is a simple script, you can also:
// 1. Compile TypeScript files first with `tsc`
// 2. Or use tsx: npx tsx app/scripts/discord-bot-runner.ts

console.log("🤖 Starting Discord Bot...");
console.log("");
console.log("Environment Setup:");
console.log("==================");
console.log(`Bot Token: ${process.env.DISCORD_BOT_TOKEN ? "✓ Set" : "✗ Missing"}`);
console.log(`Client ID: ${process.env.DISCORD_CLIENT_ID ? "✓ Set" : "✗ Missing"}`);
console.log(`Guild ID: ${process.env.DISCORD_GUILD_ID ? "✓ Set (using guild commands)" : "⚠ Optional (using global commands)"}`);
console.log(`API Key: ${process.env.DISCORD_API_KEY ? "✓ Set" : "⚠ Optional"}`);
console.log(`API URL: ${process.env.NEXT_PUBLIC_API_BASE_URL ? "✓ Set" : "Using default"}`);
console.log("");

const missingVars = [];
if (!process.env.DISCORD_BOT_TOKEN) missingVars.push("DISCORD_BOT_TOKEN");
if (!process.env.DISCORD_CLIENT_ID) missingVars.push("DISCORD_CLIENT_ID");

if (missingVars.length > 0) {
  console.error(
    `❌ Missing required environment variables: ${missingVars.join(", ")}`
  );
  console.error("");
  console.error("Please set these in your .env.local file:");
  missingVars.forEach((v) => {
    console.error(`  ${v}=your_value_here`);
  });
  process.exit(1);
}

console.log("To run the Discord bot:");
console.log("");
console.log("1. Install dependencies:");
console.log("   npm install");
console.log("");
console.log("2. Compile TypeScript:");
console.log("   npx tsc");
console.log("");
console.log("3. Run the bot:");
console.log("   node app/scripts/discord-bot-runner.js");
console.log("");
console.log("Or use ts-node:");
console.log("   npx ts-node app/scripts/discord-bot-runner.ts");
console.log("");
console.log("For development, add this to package.json:");
console.log('  "bot": "ts-node app/scripts/discord-bot-runner.ts"');
