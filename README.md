# eveq

eveq is a standalone, embeddable live-sessions app: player, Discord chat, archive, lessons, going-live copy, OBS overlays, and an optional local hardware bridge.

The live feature stays off until `LIVE_SESSIONS_ENABLED` is set. Missing stream, chat, tip, or storage settings degrade instead of crashing the build.

The home page is the Own your stage launch kit. Positioning lives in [docs/marketing/positioning.md](docs/marketing/positioning.md). Community drafts in [docs/marketing/posts/](docs/marketing/posts/) are copy-ready for the owner to post himself.

## Easy path

1. Deploy the app (Vercel button or Docker below).
2. Open `/setup` on the new host. The wizard walks through platform, channel, Discord invite, Screen scene, and bridge pairing, then gives you a copy-ready env snippet. It does not write secrets anywhere.
3. Paste the env vars into the host and redeploy. `/setup` locks once live sessions and `EVEQ_CONTROL_TOKEN` are set.
4. Install **eveq Helper** on the stream PC, enter the pairing code, and let it detect OBS.
5. Open `/control` on a phone or tablet and add it to the Home Screen.

## Deploy your own

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fpacobaco%2Feveq&env=LIVE_SESSIONS_ENABLED,LIVE_STREAM_PLATFORM,LIVE_YOUTUBE_CHANNEL_ID,DISCORD_INVITE_URL,EVEQ_BRAND_URL,EVEQ_CONTROL_TOKEN,EVEQ_BRIDGE_SECRET,EVEQ_PAIRING_CODE,EVEQ_SCENE_SCREEN&envDescription=Live%20sessions%20stay%20off%20until%20LIVE_SESSIONS_ENABLED%20is%20set.%20Control%20and%20bridge%20routes%20stay%20closed%20until%20their%20secrets%20are%20set.&envLink=https%3A%2F%2Fgithub.com%2Fpacobaco%2Feveq%2Fblob%2Fmain%2Fdocs%2Fconfiguration.md)

Docker:

```bash
docker build -t eveq .
docker run --rm -p 3000:3000 --env-file .env.local eveq
```

Required to turn features on (all optional for a successful build):

| Variable | Purpose |
|---|---|
| `LIVE_SESSIONS_ENABLED` | Opens `/live` and related routes |
| `LIVE_STREAM_PLATFORM` | `youtube`, `twitch`, `kick`, `owncast`, or `hls` |
| `LIVE_YOUTUBE_CHANNEL_ID` / platform channel or URL | Player target |
| `EVEQ_BRAND_URL` or `NEXT_PUBLIC_SITE_URL` | Public origin in copy |
| `EVEQ_CONTROL_TOKEN` | Opens `/control` and `/api/control/*` |
| `EVEQ_BRIDGE_SECRET` | Opens `/api/live/bridge` |
| `EVEQ_PAIRING_CODE` | Lets eveq Helper pair without typing the bridge secret |
| `EVEQ_SCENE_SCREEN` | OBS scene for the Screen button. Default `Screen` |

Set `EVEQ_BRAND_URL` to the public hostname you want in copy. Full list: [docs/configuration.md](docs/configuration.md).

## Quick start

```bash
npm install
cp .env.example .env.local
# set LIVE_SESSIONS_ENABLED=true when you want /live to open
npm run dev
```

Open `http://localhost:3000`. `/live` returns 404 while the flag is off. `/setup` stays available until the host is configured.

Johnny Babylon is the example brand. Copy values from `config/brand.example.env` when you want that look. Any other site can set `EVEQ_BRAND_*` instead.

## Features

- `/setup` — first-launch wizard; locks after the host is configured
- `/control` — installable home-screen panel: Go Live, Stop, Switch Camera, Screen, Save Replay
- `/live` — scheduled session, player, Discord invite or read-only chat, optional tip button
- `/live/archive` and `/live/archive/[id]` — saved replays, set lists, transcripts
- `/live/lessons` and `/live/lessons/[slug]` — sheets from `data/live-lessons.json` (ships empty)
- `/live/admin` — noindex operator page; copy for YouTube and X; never auto-posts
- `/live/overlay/now-playing` and `/live/overlay/gear` — OBS browser sources
- `/embed/player`, `/embed/chat`, `/embed/archive` — iframe embeds
- `public/embed.js` — host-page loader with postMessage resize
- `/api/public/status`, `/schedule`, `/archive` — CORS-limited read-only JSON
- Stream providers: YouTube, Twitch, Kick, Owncast, HLS
- `packages/eveq` — React components and server helpers
- `packages/eveq-bridge` — local OBS / MIDI / HTTP / camera stub / Hue agent
- `packages/eveq-helper` — menu-bar / tray helper for macOS and Windows
- `apps/ios` — native iPhone, iPad, and Apple Watch control app with field camera and screen broadcast

## Screenshots

Placeholders only. Capture these after you deploy; this repo does not ship sample sessions or invented stats.

- `[screenshot: home, Own your stage zine landing, live embed dark]`
- `[screenshot: /setup first-launch wizard]`
- `[screenshot: /control home-screen panel]`
- `[screenshot: /live countdown, unconfigured player]`
- `[screenshot: /live during the scheduled window]`
- `[screenshot: /live/archive empty state]`
- `[screenshot: OBS now-playing overlay]`

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run build` | Typecheck the package, then `next build` |
| `npm start` | Production Node server |
| `npm test` | Vitest |
| `npm run typecheck` | App, `eveq`, `eveq-bridge`, and helper |
| `npm run lint` | ESLint |
| `npm run bridge` | Start the local hardware bridge |

## Docs

Start at [docs/index.md](docs/index.md). Native app build notes are in [docs/ios-app.md](docs/ios-app.md). Screen-cast setup is in [docs/features/screen-cast.md](docs/features/screen-cast.md).

## License

Private repository. No license file is committed yet.
