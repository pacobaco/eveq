# Security notes

## Secrets stay on the server

These values must never be shipped to the browser or committed:

- `DISCORD_BOT_TOKEN`
- `DISCORD_LIVE_WEBHOOK_URL`
- `YOUTUBE_API_KEY`
- `LIVE_ARCHIVE_SECRET`
- `CRON_SECRET`
- `LIVE_ADMIN_SECRET`
- `LIVE_OVERLAY_SECRET`
- `POSTGRES_URL` / `DATABASE_URL`

Chat reads go through `/api/live/chat`. The bot token is used only on the server. Overlay and admin pages do not embed secrets in HTML.

## Admin secret

`/live/admin` 404s unless live sessions are on and an admin secret is configured. The page asks for the secret, then stores it in an httpOnly cookie. Going-live, set-list, and overlay writes require the matching bearer secret. Comparisons are constant-time.

The admin page shows copy for YouTube and X. This app never posts to YouTube or X.

## Embed allowlist

`LIVE_EMBED_ALLOWED_ORIGINS` controls:

- who may iframe `/embed/player`, `/embed/chat`, and `/embed/archive`
- who may call `/api/public/status`, `/api/public/schedule`, and `/api/public/archive`

Empty allowlist: same origin only. Other origins get no CORS header, and embed responses set `frame-ancestors` without that origin. Main `/live` pages send `frame-ancestors 'none'`.

## Public JSON

The public API is read-only. It does not accept writes, secrets, or Discord credentials. Archive list omits chat transcripts.

## Indexing

`/live/admin`, `/live/overlay/*`, and `/embed/*` are `noindex`. `robots.txt` disallows `/api/`, overlays, admin, and embeds.

## Data files

`data/live-sessions.json`, `data/live-setlists.json`, and `data/live-extras.json` are gitignored local fallbacks. Do not commit transcripts or secrets.
