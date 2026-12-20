# Getting started

## Easy path

1. Deploy with the Vercel button or the Docker one-liner in the [README](../README.md).
2. Open `/setup`. Choose `LIVE_STREAM_PLATFORM`, the channel, an optional Discord invite, the Screen scene, and generate pairing secrets.
3. Copy the env snippet into the host. eveq does not store those values. Secret fields are hidden after generation.
4. Redeploy. `/setup` locks once `LIVE_SESSIONS_ENABLED` and `EVEQ_CONTROL_TOKEN` are set.
5. On the stream PC, install eveq Helper from the GitHub release artifacts, pair with the pairing code, and detect OBS.
6. Open `/control` on iPhone, iPad, or Android and add it to the Home Screen.

## Requirements

- Node.js 22
- npm

Optional: Postgres (`POSTGRES_URL` or `DATABASE_URL`), OBS, Discord bot, YouTube Data API key.

## Local install

```bash
npm install
cp .env.example .env.local
npm run dev
```

The production build does not need live secrets. `/live` stays 404 until `LIVE_SESSIONS_ENABLED` is `true`, `1`, `yes`, or `on`. `/control` stays 404 until `EVEQ_CONTROL_TOKEN` is also set.

## First live page

1. Set `LIVE_SESSIONS_ENABLED=true`.
2. Set a brand URL: `EVEQ_BRAND_URL` or `NEXT_PUBLIC_SITE_URL`.
3. Pick a platform. YouTube needs `LIVE_YOUTUBE_CHANNEL_ID` (the `UC…` id, not the `@handle`).
4. Optional Discord invite: `DISCORD_INVITE_URL`.
5. Restart `npm run dev` and open `/live`.

`/setup` can generate this list for you.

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
- [features/screen-cast.md](features/screen-cast.md)
- [embedding.md](embedding.md)
- [marketing/positioning.md](marketing/positioning.md)
