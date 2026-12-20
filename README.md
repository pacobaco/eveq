# babylon-live

Standalone, embeddable live sessions app: YouTube or Twitch player, Discord chat, archive, lesson sheets, going-live copy, and OBS overlays.

Extracted from [johnnybabylon-site](https://github.com/pacobaco/johnnybabylon-site) live sessions (PRs #47 and #48). johnnybabylon-site is unchanged and keeps serving `/live` until a later switchover.

Every live feature stays off or degrades until its own environment variables are set. The production build does not need secrets.

## Routes

- `/live` — player, Discord invite or read-only chat, tip button, schedule
- `/live/archive` and `/live/archive/[id]` — saved sessions
- `/live/lessons` and `/live/lessons/[slug]` — lesson sheets
- `/live/admin` — noindex operator page
- `/live/overlay/now-playing` and `/live/overlay/gear` — OBS browser sources
- `/embed/player`, `/embed/chat`, `/embed/archive` — iframe widgets
- `/api/live/*` — chat, archive, setlist, going-live, overlay, admin, cron
- `/api/public/status`, `/api/public/schedule`, `/api/public/archive` — CORS-controlled read-only JSON

## Local

```bash
npm install
cp .env.example .env.local
npm run dev
```

`/live` returns 404 until `LIVE_SESSIONS_ENABLED=true`.

## Scripts

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Docs

- [Deploy standalone](docs/deploy.md) — Vercel, Docker, or any Node host
- [Embed on johnnybabylon.com](docs/embed.md) — iframe, `embed.js`, public JSON, or a later Next.js rewrite
- [Environment variables](docs/env.md)
- [Security notes](docs/security.md)
- [Migration plan for johnnybabylon-site](docs/migration.md)
- [Live session behavior](docs/live-sessions.md)

Brand defaults (name, gold-on-indigo theme, Cinzel, johnnybabylon.com links) live in env vars so another artist can host the same app.

Core helpers and React components are in `packages/live-sessions` for a Next.js site that wants to import them directly.
