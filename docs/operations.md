# Operations

## Cron

`vercel.json` schedules:

- `GET /api/live/archive` daily at 04:00 UTC
- `GET /api/live/going-live` every 15 minutes

On a Node host, call those routes yourself with the bearer secret. See [deployment/node-host.md](deployment/node-host.md).

## Monitoring

Watch archive and going-live logs. Failed Discord or YouTube lookups degrade; they should not invent sessions.

Vercel Web Analytics is included in the app shell.

## Backups

If you use Postgres, back up that database. If you use JSON files, copy `data/live-sessions.json` and `data/live-extras.json`. Those files are gitignored.

## Troubleshooting

| Symptom | Check |
|---|---|
| `/live` is 404 | `LIVE_SESSIONS_ENABLED` |
| Player missing | platform id/URL |
| Chat is the invite card | bot token, guild, channel |
| Archive route 404 | flag and archive secret |
| Embed blocked | allowlist and CSP `frame-ancestors` |
| Bridge 404 | `EVEQ_BRIDGE_SECRET` |
| Twitch embed blank | `parent=` hosts |

FAQ: the production build works with no live env vars. Features stay off.
