# Deploy standalone

This app is a Next.js 15 server. It runs on Vercel or any Node 22 host. The production build does not need live secrets. Pages stay 404 until `LIVE_SESSIONS_ENABLED` is set.

## Local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `/live`. It returns 404 until the flag is on.

## Vercel

1. Import this repository as a Next.js project.
2. Set environment variables from `docs/env.md`. Do not commit values.
3. Set `CRON_SECRET` or `LIVE_ARCHIVE_SECRET` so the scheduled archive and going-live calls are authorized.
4. `vercel.json` already schedules:
   - `GET /api/live/archive` daily at 04:00 UTC
   - `GET /api/live/going-live` every 15 minutes

Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` when that variable is set.

## Docker / any Node host

```bash
docker build -t babylon-live .
docker run --rm -p 3000:3000 --env-file .env.local babylon-live
```

The image builds with Next.js standalone output and starts `node server.js`. `npm run start` on a normal Node host uses `next start`.

On a Node host without Docker:

```bash
npm ci
npm run build
npm run start
```

Schedule the same two jobs with cron or another runner. Send the archive or admin bearer secret:

```bash
curl -fsS -H "Authorization: Bearer $LIVE_ARCHIVE_SECRET" https://live.example.com/api/live/archive
curl -fsS -H "Authorization: Bearer $LIVE_ADMIN_SECRET" https://live.example.com/api/live/going-live
```

JSON files under `data/` are a local fallback. Use Postgres in production if more than one instance can write.

## Health of a fresh deploy

- `/live` is 404 until `LIVE_SESSIONS_ENABLED=true`.
- The player stays unconfigured until a YouTube channel id or Twitch channel is set.
- Chat shows the Discord invite card until bot token, guild id, and channel id are all set.
- The tip button stays hidden until `LIVE_TIP_URL` is an https URL.
- `/embed/*` can be framed only by this origin until `LIVE_EMBED_ALLOWED_ORIGINS` lists the host site.
