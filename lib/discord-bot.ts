import { Client, GatewayIntentBits, Collection, Events } from "discord.js";
import { loadCommands } from "./discord-commands";

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.DirectMessages],
});

// Store commands in a collection
(client as any).commands = new Collection();

export async function initializeBot(token: string) {
  // Load all commands
  await loadCommands(client);

  // Handle interactions (slash commands)
  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = (client as any).commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error("Error executing command:", error);
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          content: "There was an error executing this command.",
          ephemeral: true,
        });
      } else {
        await interaction.reply({
          content: "There was an error executing this command.",
          ephemeral: true,
        });
      }
    }
  });

  // Log in
  await client.login(token);
  console.log("Discord bot connected");

  return client;
}

export default client;
