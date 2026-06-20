import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("watchlist")
  .setDescription("Manage your watchlist")
  .addSubcommand((subcommand) =>
    subcommand
      .setName("view")
      .setDescription("View your watchlist")
  )
  .addSubcommand((subcommand) =>
    subcommand
      .setName("add")
      .setDescription("Add a stock to watchlist")
      .addStringOption((option) =>
        option
          .setName("symbol")
          .setDescription("Stock symbol")
          .setRequired(true)
      )
  )
  .addSubcommand((subcommand) =>
    subcommand
      .setName("remove")
      .setDescription("Remove a stock from watchlist")
      .addStringOption((option) =>
        option
          .setName("symbol")
          .setDescription("Stock symbol")
          .setRequired(true)
      )
  );

export async function execute(interaction: any) {
  const subcommand = interaction.options.getSubcommand();
  const symbol = interaction.options.getString("symbol")?.toUpperCase();

  await interaction.deferReply({ ephemeral: true });

  try {
    if (subcommand === "view") {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/watchlists`,
        {
          headers: {
            Authorization: `Bearer ${interaction.user.id}`,
          },
        }
      );

      if (!response.ok) {
        return await interaction.editReply(
          "❌ Could not fetch watchlist. Make sure you're logged in."
        );
      }

      const data = await response.json();
      const watchlists = data.data || [];

      if (watchlists.length === 0) {
        return await interaction.editReply("📝 Your watchlist is empty.");
      }

      const embed = new EmbedBuilder()
        .setTitle("📋 My Watchlists")
        .setColor("#3B82F6");

      for (const watchlist of watchlists.slice(0, 3)) {
        const items = watchlist.items || [];
        embed.addFields({
          name: watchlist.name,
          value: items.length > 0 ? items.join(", ") : "Empty",
          inline: false,
        });
      }

      await interaction.editReply({ embeds: [embed] });
    } else if (subcommand === "add") {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/watchlists`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${interaction.user.id}`,
          },
          body: JSON.stringify({ name: "Discord Watchlist" }),
        }
      );

      if (!response.ok) {
        return await interaction.editReply(
          `❌ Could not add ${symbol} to watchlist.`
        );
      }

      const data = await response.json();
      const watchlistId = data.data?.id;

      const addResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/watchlists/${watchlistId}/items`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${interaction.user.id}`,
          },
          body: JSON.stringify({ symbol }),
        }
      );

      if (!addResponse.ok) {
        return await interaction.editReply(
          `❌ Could not add ${symbol} to watchlist.`
        );
      }

      await interaction.editReply(`✅ Added ${symbol} to watchlist.`);
    } else if (subcommand === "remove") {
      // Get watchlists to find the symbol
      const listResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/watchlists`,
        {
          headers: {
            Authorization: `Bearer ${interaction.user.id}`,
          },
        }
      );

      if (!listResponse.ok) {
        return await interaction.editReply("❌ Could not access watchlist.");
      }

      const data = await listResponse.json();
      const watchlists = data.data || [];

      // Find and remove from first watchlist containing the symbol
      for (const watchlist of watchlists) {
        if (watchlist.items?.includes(symbol)) {
          const deleteResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000"}/api/watchlists/${watchlist.id}/items`,
            {
              method: "DELETE",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${interaction.user.id}`,
              },
              body: JSON.stringify({ symbol }),
            }
          );

          if (deleteResponse.ok) {
            return await interaction.editReply(
              `✅ Removed ${symbol} from watchlist.`
            );
          }
        }
      }

      await interaction.editReply(`❌ ${symbol} not found in watchlist.`);
    }
  } catch (error) {
    console.error("Watchlist command error:", error);
    await interaction.editReply("❌ Error managing watchlist.");
  }
}
