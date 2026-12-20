# eveq

eveq is a standalone, embeddable live-sessions app: player, Discord chat, archive, lessons, going-live copy, OBS overlays, and an optional local hardware bridge.

The live feature stays off until `LIVE_SESSIONS_ENABLED` is set. Missing stream, chat, tip, or storage settings degrade instead of crashing the build.

The home page is the Own your stage launch kit. Positioning lives in [docs/marketing/positioning.md](docs/marketing/positioning.md). Community drafts in [docs/marketing/posts/](docs/marketing/posts/) are copy-ready for the owner to post himself.

## Quick start

```bash
npm install
cp .env.example .env.local
# set LIVE_SESSIONS_ENABLED=true when you want /live to open
npm run dev
```

Open `http://localhost:3000`. `/live` returns 404 while the flag is off.

Johnny Babylon is the example brand. Copy values from `config/brand.example.env` when you want that look. Any other site can set `EVEQ_BRAND_*` instead.

## Features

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
- `apps/ios` — native iPhone, iPad, and Apple Watch control app with field camera and screen broadcast

## Screenshots

Placeholders only. Capture these after you deploy; this repo does not ship sample sessions or invented stats.

- `[screenshot: home, Own your stage zine landing, live embed dark]`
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
| `npm run typecheck` | App, `eveq`, and `eveq-bridge` |
| `npm run lint` | ESLint |
| `npm run bridge` | Start the local hardware bridge |

## Docs

Start at [docs/index.md](docs/index.md). Native app build notes are in [docs/ios-app.md](docs/ios-app.md).

## License

Private repository. No license file is committed yet.
