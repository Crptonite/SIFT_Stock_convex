import { SlashCommandBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("market-summary")
  .setDescription(
    "Get the daily market summary with top gainers, losers, and indicators"
  );

export async function execute(interaction: any) {
  await interaction.deferReply();

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/discord/market-summary`,
      {
        method: "GET",
        headers: {
          "x-api-key": process.env.DISCORD_API_KEY || "",
        },
      }
    );

    if (!response.ok) {
      return await interaction.editReply("❌ Could not fetch market summary");
    }

    const data = await response.json();
    await interaction.editReply({
      content: data.message.content,
      embeds: data.message.embeds,
    });
  } catch (error) {
    console.error("Market summary command error:", error);
    await interaction.editReply(
      "❌ Error fetching market summary. Make sure the API is running."
    );
  }
}
