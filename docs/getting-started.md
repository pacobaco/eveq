# Getting started

## Requirements

- Node.js 22
- npm

Optional: Postgres (`POSTGRES_URL` or `DATABASE_URL`), OBS, Discord bot, YouTube Data API key.

## Install

```bash
npm install
cp .env.example .env.local
npm run dev
```

The production build does not need live secrets. `/live` stays 404 until `LIVE_SESSIONS_ENABLED` is `true`, `1`, `yes`, or `on`.

## First live page

1. Set `LIVE_SESSIONS_ENABLED=true`.
2. Set a brand URL: `EVEQ_BRAND_URL` or `NEXT_PUBLIC_SITE_URL`.
3. Pick a platform. YouTube needs `LIVE_YOUTUBE_CHANNEL_ID` (the `UC…` id, not the `@handle`).
4. Optional Discord invite: `DISCORD_INVITE_URL`.
5. Restart `npm run dev` and open `/live`.

## Example brand

```bash
# values also live in config/brand.example.env
EVEQ_BRAND_NAME=Johnny Babylon
EVEQ_BRAND_URL=https://www.johnnybabylon.com
EVEQ_THEME=johnny-babylon
```

## Next

- [configuration.md](configuration.md)
- [deployment/vercel.md](deployment/vercel.md)
- [embedding.md](embedding.md)
- [marketing/positioning.md](marketing/positioning.md)
