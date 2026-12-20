# Daily live guitar sessions

This is the standalone live app. `/live` is a daily OBS session page. OBS streams to YouTube Live or Twitch. The app embeds that player. Chat happens on Discord. After each session a cron or admin call stores the date, title, replay link, duration, set list, and a copy of that day's Discord messages.

The feature stays off until `LIVE_SESSIONS_ENABLED` is set. `/live`, `/live/archive`, `/live/lessons`, overlays, embeds, and live admin return 404 while it is off. The production build does not need any of these variables.

This repo does not create a Discord bot, a YouTube/Twitch channel, a Stripe Payment Link, a Ko-fi page, or a database. Set the names in `docs/env.md` on the host when you are ready. Do not commit secret values.

Brand name, colors, fonts, and outbound lesson links come from `LIVE_BRAND_*`, `LIVE_THEME`, `LIVE_LESSON_BOOKING_URL`, and `LIVE_STUDIO_VAULT_URL`. Defaults match Johnny Babylon so the extracted module still looks and behaves like the original pages.

## Streaming choice

| Option | Cost | OBS | Replay | Why it is or isn't the default |
|---|---|---|---|---|
| **YouTube Live** | Free | Native YouTube output | Same video becomes the VOD | Default. Channel live embeds need the channel id (`UC…`), not the `@handle`. |
| **Twitch** | Free | Native Twitch output | Twitch VOD | Supported with `LIVE_STREAM_PLATFORM=twitch`. Needs the Twitch channel name. Parent hosts include the brand site, this app, and embed origins. |
| Mux, Cloudflare Stream, Amazon IVS | Paid | Custom ingest | Hosted VOD | Not used. No paid streaming service is added. |

## Discord chat

Each session gets a public thread named `live-YYYY-MM-DD` on `DISCORD_LIVE_CHANNEL_ID` when the bot can create one.

When `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`, and `DISCORD_LIVE_CHANNEL_ID` are all set, `/live` shows a read-only recent-message panel beside the player (under the player on a narrow screen). The fetch is server-side, cached for about 10 seconds, and the bot token never goes to the browser. Enable the Message Content intent on the bot.

If any of those three variables is missing, `/live` shows the Join Discord invite card (`DISCORD_INVITE_URL`, or a `discord.com/channels/...` URL when guild and channel ids are set).

The Discord server widget lists members, not chat, so it is not used as the live chat view.

Site signup stays closed. Live chat does not add an account form.

## Tip jar

`LIVE_TIP_URL` is an optional https Stripe Payment Link or Ko-fi URL. When it is set, `/live` shows a tip button that opens that URL. When it is unset, the button is hidden. The app does not load Stripe secret keys, checkout code, or hard-coded prices for tips.

## Storage

Archived sessions use `POSTGRES_URL` or `DATABASE_URL`. Tables are created on first use from `db/live.sql`. If neither URL is set, records go to `data/live-sessions.json` (gitignored). Overlay and going-live state use `data/live-extras.json` in that fallback. Those files are the local fallback only.

## Archive trigger

`GET` or `POST /api/live/archive` with `Authorization: Bearer <LIVE_ARCHIVE_SECRET>` (or `CRON_SECRET`).

On Vercel, Cron calls `GET /api/live/archive` once a day at 04:00 UTC. Optional JSON body on POST: `sessionId`, `title`, `vodUrl`, `videoId`, `durationMinutes`, `setList`.

The archive job looks up the latest completed live video when `YOUTUBE_API_KEY` and `LIVE_YOUTUBE_CHANNEL_ID` are set. It stores a session only when a replay id or URL is known. It does not invent a session for a night that has no replay.

If the flag is off or no archive secret is set, the route returns 404.

### Set lists

- `POST /api/live/setlist` with the admin bearer secret and JSON `{ "sessionId": "YYYY-MM-DD", "setList": ["Song"] }`
- or a local file `data/live-setlists.json` (`LIVE_SETLIST_PATH`) mapping dates to song arrays

The set-list route returns 404 when the session was never archived. It does not create a session.

## Live lessons

`/live/lessons` and `/live/lessons/[slug]` read `data/live-lessons.json` (`LIVE_LESSONS_PATH`). The committed file is an empty array. Copy `docs/live-lesson-template.json`, fill it from a real session, and append it to the data file. Each sheet links to the configured lesson booking and Studio Vault URLs.

## Going-live alerts

`GET` or `POST /api/live/going-live` with the admin bearer secret (`LIVE_ADMIN_SECRET`, or `LIVE_ARCHIVE_SECRET` / `CRON_SECRET`).

On Vercel, Cron calls `GET /api/live/going-live` every 15 minutes. The GET handler records an announcement only while the daily window is live. POST from `/live/admin` can record it when you actually start.

If `DISCORD_LIVE_WEBHOOK_URL` is set, the first successful announcement posts one short Discord message. Later calls for the same session are no-ops.

`/live/admin` is a noindex operator page. After the secret is entered it shows copy-ready text for a YouTube community post and an X post. The app never posts to YouTube or X.

## OBS overlays

Browser-source pages, transparent background, theme colors, noindex:

- `/live/overlay/now-playing` — song title, key, BPM
- `/live/overlay/gear` — amp and pedal chain, plus a tuner placeholder

Query params `title`, `key`, `bpm`, `amp`, and `pedals` override stored values. `POST /api/live/overlay` with the overlay secret updates the stored values.

## OBS

1. In OBS: Settings → Stream.
2. Service: YouTube or Twitch.
3. Paste the stream key from that platform.
4. Add Browser Source URLs for `/live/overlay/now-playing` and `/live/overlay/gear` at 1920×1080.
5. Start Streaming at the scheduled time.

The app never receives the OBS stream key.

See also: `docs/deploy.md`, `docs/embed.md`, `docs/env.md`, `docs/security.md`, `docs/migration.md`.
