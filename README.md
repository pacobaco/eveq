# eveq

**Own your stage.** eveq is a standalone live-sessions app: player, Discord chat, archive, overlays, and the controls to run a show from a phone, a Watch, or a stream PC.

Reference deployment: [johnnybabylon.com/live](https://www.johnnybabylon.com/live).

The home page is the Own your stage launch kit. Positioning lives in [docs/marketing/positioning.md](docs/marketing/positioning.md). Community drafts in [docs/marketing/posts/](docs/marketing/posts/) are copy-ready for the owner to post himself.

Live pages stay off until `LIVE_SESSIONS_ENABLED` is set. Missing stream, chat, tip, or storage settings degrade instead of crashing the build.

[![ci](https://github.com/pacobaco/eveq/actions/workflows/ci.yml/badge.svg)](https://github.com/pacobaco/eveq/actions/workflows/ci.yml)
[![ios](https://github.com/pacobaco/eveq/actions/workflows/ios.yml/badge.svg)](https://github.com/pacobaco/eveq/actions/workflows/ios.yml)

## Features

- Multi-platform streaming: YouTube, Twitch, Kick, Owncast, and HLS
- Embeds and `embed.js` for a host site
- Discord chat, invite card, and optional going-live webhook
- Archive, set lists, transcripts, and lesson sheets
- OBS overlays and a powered-by badge (`EVEQ_POWERED_BY_BADGE`, default on)
- `eveq-bridge` hardware: OBS, MIDI, Hue, and PTZ camera stub
- Two-camera switching, plus a Screen scene for display or window capture
- One-tap Go Live from the PWA, Apple Watch, Shortcuts, and the native iOS app
- Field mode for a phone encoder with no OBS PC
- Native iOS and Watch app under `apps/ios`
- Installable `/control` PWA and first-launch `/setup` wizard
- macOS and Windows helper installer for the bridge

## Quick start

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fpacobaco%2Feveq&env=LIVE_SESSIONS_ENABLED,LIVE_STREAM_PLATFORM,LIVE_YOUTUBE_CHANNEL_ID,DISCORD_INVITE_URL,EVEQ_BRAND_URL,EVEQ_CONTROL_TOKEN,EVEQ_BRIDGE_SECRET,EVEQ_PAIRING_CODE,EVEQ_SCENE_SCREEN&envDescription=Live%20sessions%20stay%20off%20until%20LIVE_SESSIONS_ENABLED%20is%20set.%20Control%20and%20bridge%20routes%20stay%20closed%20until%20their%20secrets%20are%20set.&envLink=https%3A%2F%2Fgithub.com%2Fpacobaco%2Feveq%2Fblob%2Fmain%2Fdocs%2Fconfiguration.md)

Docker:

```bash
docker build -t eveq .
docker run --rm -p 3000:3000 --env-file .env.local eveq
```

Local development:

```bash
npm install
cp .env.example .env.local
# set LIVE_SESSIONS_ENABLED=true when you want /live to open
npm run dev
```

Open `http://localhost:3000`. Then use `/setup` to generate a copy-ready env snippet, pair the computer helper, and add `/control` to a phone Home Screen.

Set `EVEQ_BRAND_URL` to the public hostname you want in copy.

## Architecture

```mermaid
flowchart LR
  Site[Host site / embeds] --> App[eveq app]
  iOS[iOS and Watch app] -->|control API| App
  PWA["/control PWA"] -->|control API| App
  Bridge[eveq-bridge] -->|long-poll| App
  Bridge --> OBS
  Bridge --> MIDI
  Bridge --> Lights[Hue lights]
```

The stream PC opens an outbound poll. It does not need an inbound port. OBS or a mobile encoder still sends the platform stream; eveq never receives the stream key.

## Configuration

Every live feature is off or degrades until its variables are set. Secret values are never listed here. Full notes: [docs/configuration.md](docs/configuration.md).

| Name | Default | Secret |
|---|---|---|
| `EVEQ_BRAND_NAME` | `eveq` | no |
| `EVEQ_BRAND_URL` | `NEXT_PUBLIC_SITE_URL` or `http://localhost:3000` | no |
| `EVEQ_BRAND_TITLE` | `{name} live` | no |
| `EVEQ_BRAND_DESCRIPTION` | generated from the name | no |
| `EVEQ_THEME` | `eveq` | no |
| `EVEQ_LESSON_BOOKING_URL` | empty | no |
| `EVEQ_STUDIO_VAULT_URL` | empty | no |
| `EVEQ_EMBED_ALLOWED_ORIGINS` | same origin only | no |
| `NEXT_PUBLIC_SITE_URL` | unused if `EVEQ_BRAND_URL` is set | no |
| `EVEQ_POWERED_BY_BADGE` | on | no |
| `LIVE_SESSIONS_ENABLED` | off | no |
| `LIVE_SESSION_TIME` | `20:00` | no |
| `LIVE_SESSION_TIMEZONE` | `America/New_York` | no |
| `LIVE_SESSION_DURATION_MINUTES` | `90` | no |
| `LIVE_SESSION_TITLE` | `Daily live guitar session` | no |
| `LIVE_STREAM_PLATFORM` | `youtube` | no |
| `LIVE_STREAM_FALLBACK_PLATFORM` | empty | no |
| `LIVE_YOUTUBE_CHANNEL_ID` | empty | no |
| `LIVE_YOUTUBE_VIDEO_ID` | empty | no |
| `LIVE_TWITCH_CHANNEL` | empty | no |
| `LIVE_KICK_CHANNEL` | empty | no |
| `LIVE_OWNCAST_URL` | empty | no |
| `LIVE_HLS_URL` | empty | no |
| `LIVE_HLS_POSTER` | empty | no |
| `YOUTUBE_API_KEY` | empty, lookup skipped | yes |
| `DISCORD_INVITE_URL` | empty | no |
| `DISCORD_GUILD_ID` | empty | no |
| `DISCORD_LIVE_CHANNEL_ID` | empty | no |
| `DISCORD_BOT_TOKEN` | empty | yes |
| `DISCORD_LIVE_WEBHOOK_URL` | empty, webhook skipped | yes |
| `LIVE_TIP_URL` | empty, button hidden | no |
| `LIVE_ARCHIVE_SECRET` | empty, route 404 | yes |
| `CRON_SECRET` | empty | yes |
| `LIVE_ADMIN_SECRET` | archive/cron secret | yes |
| `LIVE_OVERLAY_SECRET` | admin secret | yes |
| `EVEQ_BRIDGE_SECRET` | empty, bridge route 404 | yes |
| `EVEQ_CONTROL_TOKEN` | empty, control routes 404 | yes |
| `EVEQ_PAIRING_CODE` | empty, pairing route 404 | yes |
| `EVEQ_SETUP_LOCKED` | off | no |
| `EVEQ_GO_LIVE_COUNTDOWN_SECONDS` | `0` | no |
| `EVEQ_SCENE_STARTING_SOON` | `Starting Soon` | no |
| `EVEQ_SCENE_MAIN` | `Main` | no |
| `EVEQ_SCENE_ENDING` | `Ending` | no |
| `EVEQ_SCENE_CAMERA` | `Main` | no |
| `EVEQ_SCENE_SCREEN` | `Screen` | no |
| `EVEQ_CONTROL_PATH` | `data/live-control.json` | no |
| `EVEQ_FIELD_PATH` | `data/live-field.json` | no |
| `EVEQ_CONTROL_MEMORY` | off | no |
| `POSTGRES_URL` | JSON files | yes |
| `DATABASE_URL` | JSON files | yes |
| `LIVE_STORE_PATH` | `data/live-sessions.json` | no |
| `LIVE_SETLIST_PATH` | `data/live-setlists.json` | no |
| `LIVE_LESSONS_PATH` | `data/live-lessons.json` | no |
| `LIVE_EXTRAS_PATH` | `data/live-extras.json` | no |
| `EVEQ_BRIDGE_LOCAL_SECRET` | empty, local `/action` closed | yes |
| `OBS_WEBSOCKET_PASSWORD` | empty | yes |
| `HUE_BRIDGE_USERNAME` | empty | yes |
| `EVEQ_BRIDGE_CONFIG` | `./eveq-bridge.config.json` | no |

## Repo layout

```
apps/ios/              native iPhone, iPad, and Watch app
packages/eveq/         React components and server helpers
packages/eveq-bridge/  local OBS / MIDI / HTTP / camera / Hue agent
packages/eveq-helper/  macOS menu-bar and Windows tray helper
docs/                  setup, hardware, integrations, marketing, and operations
app/                   Next.js routes, including /setup and /control
```

## Docs

- [Setup guides](docs/setups/index.md)
- [Hardware](docs/hardware/index.md)
- [Apple Shortcuts](docs/integrations/apple-shortcuts.md)
- [Streaming platforms](docs/streaming-platforms.md)
- [iOS and Watch app](docs/ios-app.md)
- [Marketing positioning](docs/marketing/positioning.md)
- [Marketing post drafts](docs/marketing/posts/)
- [Screen-cast](docs/features/screen-cast.md)
- [Configuration](docs/configuration.md)
- [Documentation index](docs/index.md)

## Security

- Keep `EVEQ_CONTROL_TOKEN`, `EVEQ_BRIDGE_SECRET`, `EVEQ_PAIRING_CODE`, Discord tokens, API keys, and database URLs on the host. Do not commit them.
- Never commit platform stream keys. OBS and the iOS encoder send those keys to the platform; eveq does not store them.
- `/setup` writes a copy-ready snippet and does not save secrets. `/control` keeps the token in an httpOnly cookie.
- See [docs/security.md](docs/security.md) and [SECURITY.md](SECURITY.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.

## License

All rights reserved, private repo.
