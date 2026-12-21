# Discord Slowmode Message Bot

An owner-only Discord bot that sends a custom message to a channel by ID and checks the channel's slowmode setting.

**Important:** This uses an official Discord bot account. It does not accept, request, or use a personal Discord user token, and messages are sent as the bot (not as your personal account).

## Features

- `/sendmessage channel_id message` — send one message to a channel.
- `/slowmode channel_id` — inspect the channel's configured slowmode.
- Only the Discord user ID in `BOT_OWNER_ID` can run commands.
- Checks the destination channel and its slowmode value.
- Queues messages from this bot per channel and spaces consecutive sends by the channel's slowmode interval.
- Disables automatic user/role/everyone mentions to reduce accidental pings.
- Uses environment variables; no secrets are stored in source files.

Discord bots are generally exempt from user slowmode enforcement. This project nevertheless applies the channel interval to its own consecutive sends as a conservative sending policy. The queue is in memory and resets when the bot restarts.

## Requirements

- Node.js 20 or newer
- A Discord application with a Bot user
- The bot invited to your server with View Channels and Send Messages permissions

## Setup

1. Create an application in the Discord Developer Portal and add a Bot user.
2. Copy the **bot token** from the Bot page. Never use your personal account token.
3. Enable Developer Mode in Discord, then copy:
   - Application ID → `DISCORD_CLIENT_ID`
   - Your server ID → `DISCORD_GUILD_ID`
   - Your Discord user ID → `BOT_OWNER_ID`
4. Copy `.env.example` to `.env` and fill in the values.
5. Install dependencies:

   ```bash
   npm install
   ```

6. Register the slash commands:

   ```bash
   npm run deploy
   ```

7. Start the bot:

   ```bash
   npm start
   ```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DISCORD_BOT_TOKEN` | Bot token from the Developer Portal |
| `DISCORD_CLIENT_ID` | Application ID |
| `DISCORD_GUILD_ID` | Server where commands should be registered |
| `BOT_OWNER_ID` | Only user allowed to run the commands |

## Usage

- Run `/slowmode` and provide a channel ID to check its slowmode.
- Run `/sendmessage`, enter the destination channel ID, then enter the message.
- The bot must have permission to view and send messages in the destination channel.

## Security

- Do not commit `.env`.
- If a bot token is exposed, reset it immediately in the Discord Developer Portal.
- Do not paste tokens into chat, issues, screenshots, or public repositories.
