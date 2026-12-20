# Configuration

Every live feature is off or degrades until its variables are set. Do not commit secret values.

Example values below are labeled examples, not production data.

## Brand

| Name | Purpose | Required | Default | Example | Sensitivity |
|---|---|---|---|---|---|
| `EVEQ_BRAND_NAME` | Site and copy name | optional | `eveq` | `Johnny Babylon` | public |
| `EVEQ_BRAND_URL` | Public origin for copy and metadata | optional | `NEXT_PUBLIC_SITE_URL` or `http://localhost:3000` | `https://www.johnnybabylon.com` | public |
| `EVEQ_BRAND_TITLE` | Default document title | optional | `{name} live` | `Johnny Babylon live` | public |
| `EVEQ_BRAND_DESCRIPTION` | Meta description | optional | generated from the name | `Daily live guitar session…` | public |
| `EVEQ_THEME` | `eveq` or `johnny-babylon` | optional | `eveq` | `johnny-babylon` | public |
| `EVEQ_LESSON_BOOKING_URL` | Lesson detail outbound link | optional | empty, link hidden | `https://www.johnnybabylon.com/lessons` | public |
| `EVEQ_STUDIO_VAULT_URL` | Lesson detail outbound link | optional | empty, link hidden | `https://www.johnnybabylon.com/studio` | public |
| `EVEQ_EMBED_ALLOWED_ORIGINS` | Comma-separated iframe and CORS allowlist | optional | same origin only | `https://www.johnnybabylon.com,https://johnnybabylon.com` | public |
| `NEXT_PUBLIC_SITE_URL` | Fallback public origin | optional | unused if `EVEQ_BRAND_URL` is set | `https://www.johnnybabylon.com` | public |
| `EVEQ_POWERED_BY_BADGE` | Show the "powered by eveq" badge on overlays and the site footer | optional | on | `false` | public |

Hosted preview domains are ignored in public copy.

## Flag and schedule

| Name | Purpose | Required | Default | Example | Sensitivity |
|---|---|---|---|---|---|
| `LIVE_SESSIONS_ENABLED` | Turns `/live` and related routes on | required to open live pages | off | `true` | public |
| `LIVE_SESSION_TIME` | Daily start `HH:MM` | optional | `20:00` | `20:00` | public |
| `LIVE_SESSION_TIMEZONE` | IANA zone | optional | `America/New_York` | `America/New_York` | public |
| `LIVE_SESSION_DURATION_MINUTES` | Window length, 15–720 | optional | `90` | `90` | public |
| `LIVE_SESSION_TITLE` | Default session title | optional | `Daily live guitar session` | `Night session` | public |

## Stream providers

| Name | Purpose | Required | Default | Example | Sensitivity |
|---|---|---|---|---|---|
| `LIVE_STREAM_PLATFORM` | `youtube`, `twitch`, `kick`, `owncast`, `hls` | optional | `youtube` | `twitch` | public |
| `LIVE_STREAM_FALLBACK_PLATFORM` | Used when the primary reports offline | optional | empty | `youtube` | public |
| `LIVE_YOUTUBE_CHANNEL_ID` | YouTube channel id | for YouTube | empty | `UCabcdefghijklmnopqrstuv` | public |
| `LIVE_YOUTUBE_VIDEO_ID` | Force a video id | optional | empty | `abcdefghijk` | public |
| `LIVE_TWITCH_CHANNEL` | Twitch channel name | for Twitch | empty | `examplechannel` | public |
| `LIVE_KICK_CHANNEL` | Kick channel name | for Kick | empty | `examplekick` | public |
| `LIVE_OWNCAST_URL` | Owncast origin | for Owncast | empty | `https://stream.example.com` | public |
| `LIVE_HLS_URL` | HLS playlist | for HLS | empty | `https://cdn.example.com/live/index.m3u8` | public |
| `LIVE_HLS_POSTER` | HLS poster image | optional | empty | `https://cdn.example.com/poster.jpg` | public |
| `YOUTUBE_API_KEY` | Live/VOD lookup | optional | empty, lookup skipped | *(set in the host)* | secret, server-only |

## Discord

| Name | Purpose | Required | Default | Example | Sensitivity |
|---|---|---|---|---|---|
| `DISCORD_INVITE_URL` | Join card | optional | empty | `https://discord.gg/example` | public |
| `DISCORD_GUILD_ID` | Guild for channel links and threads | for bot chat | empty | `guild-id` | public |
| `DISCORD_LIVE_CHANNEL_ID` | Live channel | for bot chat | empty | `channel-id` | public |
| `DISCORD_BOT_TOKEN` | Server-side chat read | for bot chat | empty | *(set in the host)* | secret, server-only |
| `DISCORD_LIVE_WEBHOOK_URL` | One going-live Discord post | optional | empty, webhook skipped | `https://discord.com/api/webhooks/…` | secret, server-only |

## Tips, secrets, storage

| Name | Purpose | Required | Default | Example | Sensitivity |
|---|---|---|---|---|---|
| `LIVE_TIP_URL` | https tip link | optional | empty, button hidden | `https://ko-fi.com/example` | public |
| `LIVE_ARCHIVE_SECRET` | Archive cron/admin bearer | required to open archive route | empty, route 404 | *(set in the host)* | secret |
| `CRON_SECRET` | Fallback archive/cron bearer | optional | empty | *(set in the host)* | secret |
| `LIVE_ADMIN_SECRET` | Admin, going-live, set list | optional | archive/cron secret | *(set in the host)* | secret |
| `LIVE_OVERLAY_SECRET` | Overlay POST | optional | admin secret | *(set in the host)* | secret |
| `EVEQ_BRIDGE_SECRET` | `/api/live/bridge` | required to open bridge route | empty, route 404 | *(set in the host)* | secret |
| `EVEQ_CONTROL_TOKEN` | `/api/control/*` and `/control` | required to open control routes | empty, route 404 | *(set in the host)* | secret |
| `EVEQ_PAIRING_CODE` | Helper pairing at `/api/live/bridge/pair` | required to pair the tray app | empty, route 404 | *(set in the host)* | secret |
| `EVEQ_SETUP_LOCKED` | Force-lock `/setup` | optional | off | `true` | public |
| `EVEQ_GO_LIVE_COUNTDOWN_SECONDS` | Delay after StartStream before Main | optional | `0` | `10` | public |
| `EVEQ_SCENE_STARTING_SOON` | OBS scene at go-live | optional | `Starting Soon` | `Starting Soon` | public |
| `EVEQ_SCENE_MAIN` | OBS scene after countdown | optional | `Main` | `Main` | public |
| `EVEQ_SCENE_ENDING` | OBS scene after stop | optional | `Ending` | `Ending` | public |
| `EVEQ_SCENE_CAMERA` | Default switch-camera scene | optional | `Main` | `Guitar close` | public |
| `EVEQ_SCENE_SCREEN` | Screen-cast scene | optional | `Screen` | `Screen` | public |
| `EVEQ_CONTROL_PATH` | Control queue JSON path | optional | `data/live-control.json` | | local path |
| `EVEQ_FIELD_PATH` | Field-session JSON path | optional | `data/live-field.json` | | local path |
| `EVEQ_CONTROL_MEMORY` | Keep control/field state in memory | optional, tests | off | `1` | local |
| `POSTGRES_URL` | Session storage | optional | JSON files | *(set in the host)* | secret |
| `DATABASE_URL` | Fallback database URL | optional | JSON files | *(set in the host)* | secret |
| `LIVE_STORE_PATH` | JSON session file | optional | `data/live-sessions.json` | `/var/eveq/live-sessions.json` | local path |
| `LIVE_SETLIST_PATH` | Set-list sidecar | optional | `data/live-setlists.json` | | local path |
| `LIVE_LESSONS_PATH` | Lesson sheets | optional | `data/live-lessons.json` | | local path |
| `LIVE_EXTRAS_PATH` | Overlay/going-live JSON | optional | `data/live-extras.json` | | local path |

## Bridge process (local PC, not the web host)

| Name | Purpose | Required | Default | Example | Sensitivity |
|---|---|---|---|---|---|
| `EVEQ_BRIDGE_SECRET` | Auth to the eveq app | yes, to talk to the app | empty | *(local env)* | secret |
| `EVEQ_BRIDGE_LOCAL_SECRET` | Auth for the local HTTP adapter | yes, to open `/action` | empty, route closed | *(local env)* | secret |
| `OBS_WEBSOCKET_PASSWORD` | OBS websocket | if OBS auth is on | empty | *(local env)* | secret |
| `HUE_BRIDGE_USERNAME` | Hue local API user | for lights | empty | *(local env)* | secret |
| `EVEQ_BRIDGE_CONFIG` | Config path | optional | `./eveq-bridge.config.json` | | local path |
