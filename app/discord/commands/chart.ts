import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("chart")
  .setDescription("Get chart data and candles for a stock")
  .addStringOption((option) =>
    option
      .setName("symbol")
      .setDescription("Stock symbol (e.g., NVDA, TSLA)")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("interval")
      .setDescription("Chart interval")
      .setRequired(false)
      .addChoices(
        { name: "1m", value: "1m" },
        { name: "5m", value: "5m" },
        { name: "15m", value: "15m" },
        { name: "1h", value: "1h" },
        { name: "1d", value: "1d" },
        { name: "1w", value: "1w" }
      )
  );

export async function execute(interaction: any) {
  const symbol = interaction.options.getString("symbol").toUpperCase();
  const interval = interaction.options.getString("interval") || "1d";

  await interaction.deferReply();

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/market/candles`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol, interval }),
      }
    );

    if (!response.ok) {
      return await interaction.editReply(
        `❌ Could not fetch chart for ${symbol}`
      );
    }

    const data = await response.json();
    const candles = data.data || [];

    if (candles.length === 0) {
      return await interaction.editReply(
        `❌ No chart data available for ${symbol}`
      );
    }

    const latest = candles[candles.length - 1];
    const prev = candles[candles.length - 2] || latest;

    const changePercent = ((latest.close - prev.close) / prev.close) * 100;
    const isUp = changePercent >= 0;

    const embed = new EmbedBuilder()
      .setTitle(`${symbol} Chart (${interval})`)
      .setColor(isUp ? "#22C55E" : "#EF4444")
      .addFields(
        {
          name: "Current Price",
          value: `$${latest.close.toFixed(2)}`,
          inline: true,
        },
        {
          name: "Change",
          value: `${isUp ? "📈" : "📉"} ${changePercent.toFixed(2)}%`,
          inline: true,
        },
        {
          name: "Open",
          value: `$${latest.open.toFixed(2)}`,
          inline: true,
        },
        {
          name: "High",
          value: `$${latest.high.toFixed(2)}`,
          inline: true,
        },
        {
          name: "Low",
          value: `$${latest.low.toFixed(2)}`,
          inline: true,
        },
        {
          name: "Volume",
          value: (latest.volume || 0).toLocaleString(),
          inline: true,
        },
        {
          name: "Data Points",
          value: `${candles.length} candles`,
          inline: false,
        }
      )
      .setFooter({
        text: "SIFT Stock • Chart Data",
      })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("Chart command error:", error);
    await interaction.editReply(`❌ Error fetching chart for ${symbol}`);
  }
}
