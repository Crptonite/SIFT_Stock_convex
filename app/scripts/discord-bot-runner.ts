/**
 * Discord Bot Runner
 * This script initializes and starts the Discord bot with all slash commands
 */

import "dotenv/config";
import { initializeBot } from "@/lib/discord-bot";

const token = process.env.DISCORD_BOT_TOKEN;

if (!token) {
  console.error("❌ DISCORD_BOT_TOKEN is not set in environment variables");
  process.exit(1);
}

console.log("🤖 Initializing Discord Bot...");
console.log("Loaded commands will be registered with Discord");
console.log("");

initializeBot(token)
  .then(() => {
    console.log("✅ Bot is online and ready!");
    console.log("");
    console.log("Available commands:");
    console.log("  /quote - Get stock quote");
    console.log("  /chart - Get chart data");
    console.log("  /search - Search for stocks");
    console.log("  /market-summary - Get market overview");
    console.log("  /portfolio - View your portfolio");
    console.log("  /watchlist - Manage watchlist");
    console.log("  /help - Show help");
  })
  .catch((error) => {
    console.error("❌ Failed to start bot:", error);
    process.exit(1);
  });

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n👋 Shutting down bot...");
  process.exit(0);
});
