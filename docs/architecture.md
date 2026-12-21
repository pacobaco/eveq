# Architecture

eveq is an npm workspace:

- the Next.js app at the repo root
- `packages/eveq` — components and server helpers
- `packages/eveq-bridge` — local hardware agent

```mermaid
flowchart LR
  Browser --> App[Next.js eveq app]
  HostPage[Host site] -->|iframe or embed.js| App
  App --> Store[(Postgres or JSON files)]
  App --> Discord[Discord API]
  App --> YT[YouTube Data API]
  Bridge[eveq-bridge on the stream PC] -->|Bearer EVEQ_BRIDGE_SECRET| App
  OBS --> Bridge
  MIDI --> Bridge
```

## Request path

1. Middleware sets frame and CORS headers. Embed routes allow `frame-ancestors` from `EVEQ_EMBED_ALLOWED_ORIGINS` plus self. Other pages send `frame-ancestors 'none'`.
2. Live pages 404 when `LIVE_SESSIONS_ENABLED` is off.
3. Server helpers read env, never send bot tokens or API keys to the browser.
4. Archive, going-live, overlay, set list, admin, and bridge routes require secrets.

## Data

- Sessions: Postgres when a database URL is set, otherwise `data/live-sessions.json`
- Overlay and going-live: Postgres or `data/live-extras.json`
- Lessons: `data/live-lessons.json`
- Set-list sidecar: `data/live-setlists.json`

## Player providers

`LIVE_STREAM_PLATFORM` selects YouTube, Twitch, Kick, Owncast, or HLS. See [streaming-platforms.md](streaming-platforms.md).

## What stayed in johnnybabylon-site

This repo does not change johnnybabylon-site. That site keeps its current `/live` module until a later switchover. See [migration-from-johnnybabylon-site.md](migration-from-johnnybabylon-site.md).
