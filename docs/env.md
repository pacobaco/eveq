# Environment variables

Names only. Do not commit secret values. Every live feature stays off or degrades until its own variables are set.

## Brand

| Name | Required | Purpose |
|---|---|---|
| `LIVE_BRAND_NAME` | no | Artist or site name in headings, titles, and going-live copy context. Default: `Johnny Babylon`. |
| `LIVE_BRAND_URL` | no | Public site URL used for metadata, lesson links, and Twitch parent. Default: `https://www.johnnybabylon.com`. |
| `LIVE_THEME` | no | `johnny-babylon` (gold on indigo, Cinzel) or a JSON object of theme colors and font names. |
| `LIVE_LESSON_BOOKING_URL` | no | Lesson booking link on live lesson sheets. Defaults to `{LIVE_BRAND_URL}/lessons`. |
| `LIVE_STUDIO_VAULT_URL` | no | Studio Vault link on live lesson sheets. Defaults to `{LIVE_BRAND_URL}/studio`. |
| `LIVE_APP_URL` | no | Public URL of this live app. Added as a Twitch embed parent. |
| `NEXT_PUBLIC_SITE_URL` | no | Fallback public URL when `LIVE_BRAND_URL` is unset. Same role as on johnnybabylon-site. |

## Feature flag and stream

| Name | Required | Purpose |
|---|---|---|
| `LIVE_SESSIONS_ENABLED` | yes, to turn pages on | `/live`, archive, lessons, overlays, embeds, and live APIs 404 while unset. |
| `LIVE_STREAM_PLATFORM` | no | `youtube` (default) or `twitch`. |
| `LIVE_YOUTUBE_CHANNEL_ID` | for YouTube channel live embed | Channel id (`UC…`), not the `@handle`. |
| `LIVE_YOUTUBE_VIDEO_ID` | no | Optional specific video id. |
| `LIVE_TWITCH_CHANNEL` | for Twitch | Twitch channel name. |
| `LIVE_TWITCH_PARENTS` | no | Extra Twitch `parent` hosts, comma-separated. |
| `LIVE_SESSION_TIME` | no | Daily start `HH:MM`. Default `20:00`. |
| `LIVE_SESSION_TIMEZONE` | no | IANA timezone. Default `America/New_York`. |
| `LIVE_SESSION_DURATION_MINUTES` | no | Session length. Default `90`. |
| `LIVE_SESSION_TITLE` | no | Default session title. |
| `YOUTUBE_API_KEY` | no | Looks up the current live or latest completed live video. Server-only. |

## Discord

| Name | Required | Purpose |
|---|---|---|
| `DISCORD_INVITE_URL` | no | Join-card URL when read-only chat is not configured. |
| `DISCORD_GUILD_ID` | for chat | Guild id. |
| `DISCORD_LIVE_CHANNEL_ID` | for chat | Live channel id. Daily threads are named `live-YYYY-MM-DD`. |
| `DISCORD_BOT_TOKEN` | for chat | Server-only bot token. Enable the Message Content intent. |
| `DISCORD_LIVE_WEBHOOK_URL` | no | Optional going-live webhook. Posts at most once per session. |

## Tips, archive, admin, storage

| Name | Required | Purpose |
|---|---|---|
| `LIVE_TIP_URL` | no | https Stripe Payment Link or Ko-fi URL. Tip button stays hidden when unset. |
| `LIVE_ARCHIVE_SECRET` | for archive | Bearer secret for `GET`/`POST /api/live/archive`. |
| `CRON_SECRET` | no | Accepted as the archive bearer token for scheduled jobs. |
| `LIVE_ADMIN_SECRET` | for admin | `/live/admin`, going-live, and set-list updates. Falls back to archive/cron secret. |
| `LIVE_OVERLAY_SECRET` | no | `POST /api/live/overlay`. Falls back to the admin secret. |
| `POSTGRES_URL` | no | Postgres URL for sessions, overlay, and going-live state. |
| `DATABASE_URL` | no | Alternate Postgres URL. |
| `LIVE_STORE_PATH` | no | JSON archive fallback. Default `data/live-sessions.json`. |
| `LIVE_SETLIST_PATH` | no | Optional set-list sidecar. Default `data/live-setlists.json`. |
| `LIVE_LESSONS_PATH` | no | Lesson sheets. Default `data/live-lessons.json`. |
| `LIVE_EXTRAS_PATH` | no | Overlay and going-live JSON fallback. Default `data/live-extras.json`. |

## Embedding

| Name | Required | Purpose |
|---|---|---|
| `LIVE_EMBED_ALLOWED_ORIGINS` | no | Comma-separated origins allowed to iframe `/embed/*` and call `/api/public/*`. Empty means same origin only. |
