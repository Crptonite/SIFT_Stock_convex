import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("help")
  .setDescription("View all available commands");

export async function execute(interaction: any) {
  const embed = new EmbedBuilder()
    .setTitle("📖 SIFT Stock Bot Commands")
    .setColor("#C0A47B")
    .addFields(
      {
        name: "/quote [symbol]",
        value:
          "Get real-time stock quote with price, change, and volume\nExample: `/quote NVDA`",
        inline: false,
      },
      {
        name: "/chart [symbol] [interval?]",
        value:
          "Get chart data with OHLCV candles\nIntervals: 1m, 5m, 15m, 1h, 1d, 1w\nExample: `/chart TSLA 1d`",
        inline: false,
      },
      {
        name: "/search [query]",
        value:
          "Search for stocks by name or symbol\nExample: `/search nvidia`",
        inline: false,
      },
      {
        name: "/market-summary",
        value:
          "Get daily market summary with top gainers, losers, and indicators",
        inline: false,
      },
      {
        name: "/portfolio",
        value:
          "View your portfolio summary, total value, and top positions (requires login)",
        inline: false,
      },
      {
        name: "/watchlist [view|add|remove]",
        value:
          "Manage your watchlist\nSubcommands: `view`, `add [symbol]`, `remove [symbol]`",
        inline: false,
      },
      {
        name: "/help",
        value: "Show this help message",
        inline: false,
      }
    )
    .setFooter({
      text: "SIFT Stock Bot • Powered by market data APIs",
    })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
