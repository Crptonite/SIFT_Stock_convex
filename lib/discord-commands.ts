import { Client, REST, Routes, Collection } from "discord.js";
import { readdir } from "fs/promises";
import { join } from "path";

export async function loadCommands(client: Client) {
  const commands = new Collection<string, any>();
  const commandsPath = join(process.cwd(), "app", "discord", "commands");

  try {
    const commandFiles = await readdir(commandsPath);
    const jsFiles = commandFiles.filter((file) => file.endsWith(".ts"));

    for (const file of jsFiles) {
      const filePath = join(commandsPath, file);
      const command = await import(filePath);

      if ("data" in command && "execute" in command) {
        commands.set(command.data.name, command);
      } else {
        console.warn(
          `Command at ${filePath} is missing required "data" or "execute" property.`
        );
      }
    }

    (client as any).commands = commands;
    console.log(`Loaded ${commands.size} commands`);

    // Register commands with Discord
    await registerCommands(commands);
  } catch (error) {
    console.error("Error loading commands:", error);
  }
}

export async function registerCommands(commands: Collection<string, any>) {
  const token = process.env.DISCORD_BOT_TOKEN;
  const clientId = process.env.DISCORD_CLIENT_ID;
  const guildId = process.env.DISCORD_GUILD_ID;

  if (!token || !clientId) {
    console.warn("Missing DISCORD_BOT_TOKEN or DISCORD_CLIENT_ID");
    return;
  }

  const rest = new REST().setToken(token);

  try {
    const commandData = commands.map((cmd) => cmd.data.toJSON());

    if (guildId) {
      // Register guild commands (instant, for development)
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
        body: commandData,
      });
      console.log(`Registered ${commands.size} guild commands`);
    } else {
      // Register global commands (can take up to 1 hour)
      await rest.put(Routes.applicationCommands(clientId), {
        body: commandData,
      });
      console.log(`Registered ${commands.size} global commands`);
    }
  } catch (error) {
    console.error("Error registering commands:", error);
  }
}
