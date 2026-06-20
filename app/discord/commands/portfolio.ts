import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("portfolio")
  .setDescription("View your portfolio summary and positions");

export async function execute(interaction: any) {
  await interaction.deferReply({ ephemeral: true });

  try {
    // Get account summary
    const summaryResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/account/summary`,
      {
        headers: {
          Authorization: `Bearer ${interaction.user.id}`,
        },
      }
    );

    if (!summaryResponse.ok) {
      return await interaction.editReply(
        "❌ Could not fetch portfolio. Make sure you're logged in."
      );
    }

    const summaryData = await summaryResponse.json();
    const summary = summaryData.data;

    // Get positions
    const positionsResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/portfolio/positions`,
      {
        headers: {
          Authorization: `Bearer ${interaction.user.id}`,
        },
      }
    );

    const positionsData =
      positionsResponse.ok && (await positionsResponse.json());
    const positions = positionsData?.data || [];

    const embed = new EmbedBuilder()
      .setTitle("📊 Portfolio Summary")
      .setColor("#C0A47B")
      .addFields(
        {
          name: "Portfolio Value",
          value: `$${(summary.totalValue || 0).toFixed(2)}`,
          inline: true,
        },
        {
          name: "Cash Balance",
          value: `$${(summary.cashBalance || 0).toFixed(2)}`,
          inline: true,
        },
        {
          name: "Total Return",
          value: `${summary.totalReturn >= 0 ? "📈" : "📉"} ${(summary.totalReturn || 0).toFixed(2)}%`,
          inline: true,
        }
      );

    if (positions.length > 0) {
      const positionsSummary = positions
        .slice(0, 5)
        .map((pos: any) => {
          const returnPct = (
            ((pos.currentPrice - pos.avgCost) / pos.avgCost) *
            100
          ).toFixed(2);
          return `${pos.symbol}: ${pos.shares} @ $${pos.currentPrice.toFixed(2)} (${returnPct}%)`;
        })
        .join("\n");

      embed.addFields({
        name: "Top Positions",
        value: positionsSummary || "No positions",
        inline: false,
      });
    }

    embed.setFooter({
      text: "SIFT Stock • Portfolio Data",
    });

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("Portfolio command error:", error);
    await interaction.editReply(
      "❌ Error fetching portfolio. Make sure the API is running."
    );
  }
}
