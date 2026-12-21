require("dotenv").config();
const { REST, Routes, SlashCommandBuilder } = require("discord.js");

const { DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID } = process.env;

if (!DISCORD_BOT_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) {
  console.error("Set DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID and DISCORD_GUILD_ID in .env");
  process.exit(1);
}

const commands = [
  new SlashCommandBuilder()
    .setName("sendmessage")
    .setDescription("Send one custom message to a channel as this bot.")
    .addStringOption((option) =>
      option.setName("channel_id")
        .setDescription("The destination channel ID")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option.setName("message")
        .setDescription("The message to send (up to 2000 characters)")
        .setMaxLength(2000)
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName("slowmode")
    .setDescription("Check a text channel's slowmode.")
    .addStringOption((option) =>
      option.setName("channel_id")
        .setDescription("The channel ID to inspect")
        .setRequired(true)
    )
].map((command) => command.toJSON());

const rest = new REST({ version: "10" }).setToken(DISCORD_BOT_TOKEN);

(async () => {
  try {
    await rest.put(
      Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID),
      { body: commands }
    );
    console.log("Slash commands registered successfully in the configured server.");
  } catch (error) {
    console.error("Failed to register slash commands:", error);
    process.exitCode = 1;
  }
})();
