import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("search")
  .setDescription("Search for stocks by name or symbol")
  .addStringOption((option) =>
    option
      .setName("query")
      .setDescription("Stock name or symbol to search")
      .setRequired(true)
  );

export async function execute(interaction: any) {
  const query = interaction.options.getString("query");

  await interaction.deferReply();

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/market/search`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      }
    );

    if (!response.ok) {
      return await interaction.editReply(`❌ No results found for "${query}"`);
    }

    const data = await response.json();
    const results = data.data || [];

    if (results.length === 0) {
      return await interaction.editReply(`❌ No results found for "${query}"`);
    }

    const embed = new EmbedBuilder()
      .setTitle(`Search Results for "${query}"`)
      .setColor("#3B82F6")
      .addFields(
        results.slice(0, 10).map((result: any) => ({
          name: `${result.symbol} - ${result.name}`,
          value: `${result.type || "Stock"} • Exchange: ${result.exchange || "Unknown"}`,
          inline: false,
        }))
      )
      .setFooter({
        text: `Found ${results.length} result${results.length !== 1 ? "s" : ""}`,
      });

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("Search command error:", error);
    await interaction.editReply(`❌ Error searching for "${query}"`);
  }
}
