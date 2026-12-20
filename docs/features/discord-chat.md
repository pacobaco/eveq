# Discord chat

Chat stays on Discord. eveq does not add a site signup.

When `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`, and `DISCORD_LIVE_CHANNEL_ID` are all set, `/live` shows a read-only recent-message panel. The fetch is server-side and cached for about 10 seconds. Enable the Message Content intent on the bot.

If any of those three is missing, `/live` shows the join card (`DISCORD_INVITE_URL`, or a `discord.com/channels/...` URL when guild and channel ids exist).

Each session can get a public thread named `live-YYYY-MM-DD` when the bot can create one.
