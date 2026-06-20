import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("quote")
  .setDescription("Get stock quote for a symbol")
  .addStringOption((option) =>
    option
      .setName("symbol")
      .setDescription("Stock symbol (e.g., NVDA, TSLA)")
      .setRequired(true)
  );

export async function execute(interaction: any) {
  const symbol = interaction.options.getString("symbol").toUpperCase();

  await interaction.deferReply();

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/market/quote`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol }),
      }
    );

    if (!response.ok) {
      return await interaction.editReply(
        `❌ Could not fetch quote for ${symbol}`
      );
    }

    const data = await response.json();
    const quote = data.data;

    const embed = new EmbedBuilder()
      .setTitle(`${symbol} Stock Quote`)
      .setColor(quote.change >= 0 ? "#22C55E" : "#EF4444")
      .addFields(
        {
          name: "Price",
          value: `$${quote.price.toFixed(2)}`,
          inline: true,
        },
        {
          name: "Change",
          value: `${quote.change >= 0 ? "📈" : "📉"} $${Math.abs(quote.change).toFixed(2)} (${quote.changePercent.toFixed(2)}%)`,
          inline: true,
        },
        {
          name: "Volume",
          value: quote.volume.toLocaleString(),
          inline: true,
        },
        {
          name: "Day High/Low",
          value: `$${quote.dayHigh?.toFixed(2) || "N/A"} / $${quote.dayLow?.toFixed(2) || "N/A"}`,
          inline: false,
        }
      )
      .setFooter({
        text: "SIFT Stock • Market Data",
      })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("Quote command error:", error);
    await interaction.editReply(`❌ Error fetching quote for ${symbol}`);
  }
}
