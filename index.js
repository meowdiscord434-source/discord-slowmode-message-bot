require("dotenv").config();
const { Client, GatewayIntentBits, SlashCommandBuilder, MessageFlags } = require("discord.js");

const token = process.env.DISCORD_BOT_TOKEN;
const ownerId = process.env.BOT_OWNER_ID;

if (!token || !ownerId) {
  console.error("Missing DISCORD_BOT_TOKEN or BOT_OWNER_ID in .env");
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const lastSentAt = new Map();
const sendQueues = new Map();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isOwner(interaction) {
  return interaction.user.id === ownerId;
}

async function getTextChannel(channelId) {
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel || !channel.isTextBased() || typeof channel.send !== "function") {
    throw new Error("I couldn't find a sendable text channel with that ID.");
  }
  return channel;
}

async function sendRespectingSlowmode(channel, content) {
  const slowmodeMs = Math.max(0, Number(channel.rateLimitPerUser || 0) * 1000);
  const previousQueue = sendQueues.get(channel.id) || Promise.resolve();

  const task = previousQueue.catch(() => {}).then(async () => {
    const lastSent = lastSentAt.get(channel.id) || 0;
    const waitMs = Math.max(0, lastSent + slowmodeMs - Date.now());

    // Discord interactions expire after 15 minutes; don't leave a command hanging.
    if (waitMs > 14 * 60 * 1000) {
      const seconds = Math.ceil(waitMs / 1000);
      throw new Error(`This bot's slowmode queue needs about ${seconds}s. Try again later.`);
    }

    if (waitMs > 0) await sleep(waitMs);

    const message = await channel.send({
      content,
      allowedMentions: { parse: [], users: [], roles: [], repliedUser: false }
    });

    lastSentAt.set(channel.id, Date.now());
    return message;
  });

  sendQueues.set(channel.id, task);
  try {
    return await task;
  } finally {
    if (sendQueues.get(channel.id) === task) sendQueues.delete(channel.id);
  }
}

client.once("ready", () => {
  console.log(`Logged in as bot ${client.user.tag}`);
  console.log("Owner-only message sender is ready.");
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (!isOwner(interaction)) {
    return interaction.reply({
      content: "Only the configured bot owner can use this command.",
      flags: MessageFlags.Ephemeral
    });
  }

  if (interaction.commandName === "slowmode") {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const channelId = interaction.options.getString("channel_id", true).trim();
      const channel = await getTextChannel(channelId);
      const seconds = Number(channel.rateLimitPerUser || 0);
      await interaction.editReply(
        `Channel: <#${channel.id}>\\nSlowmode: **${seconds} second(s)**\\nThe sender will space its own messages by this interval.`
      );
    } catch (error) {
      await interaction.editReply(`Couldn't check slowmode: ${error.message}`);
    }
    return;
  }

  if (interaction.commandName === "sendmessage") {
    const channelId = interaction.options.getString("channel_id", true).trim();
    const content = interaction.options.getString("message", true);

    if (!/^\d{17,20}$/.test(channelId)) {
      return interaction.reply({
        content: "That doesn't look like a valid Discord channel ID.",
        flags: MessageFlags.Ephemeral
      });
    }

    if (!content.trim() || content.length > 2000) {
      return interaction.reply({
        content: "Your message must contain 1–2000 characters.",
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    try {
      const channel = await getTextChannel(channelId);
      const slowmode = Number(channel.rateLimitPerUser || 0);
      const sent = await sendRespectingSlowmode(channel, content);
      await interaction.editReply(
        `Sent successfully as **${client.user.tag}** to <#${channel.id}>.\\nChannel slowmode: **${slowmode}s**.\\nMessage ID: \`${sent.id}\``
      );
    } catch (error) {
      await interaction.editReply(`Message not sent: ${error.message}`);
    }
  }
});

client.on("error", (error) => console.error("Discord client error:", error));
process.on("unhandledRejection", (error) => console.error("Unhandled rejection:", error));

client.login(token);
