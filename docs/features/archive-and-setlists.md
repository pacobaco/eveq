# Archive and set lists

`GET` or `POST /api/live/archive` with `Authorization: Bearer <LIVE_ARCHIVE_SECRET>` (or `CRON_SECRET`).

The job stores a session only when a replay id or URL is known. It does not invent a session for a night with no replay. YouTube is the only provider with automatic replay lookup today. Other platforms degrade: pass `videoId` or `vodUrl` in the POST body, or skip.

Set lists:

- `POST /api/live/setlist` with the admin secret and `{ "sessionId": "YYYY-MM-DD", "setList": ["Song"] }`
- or `data/live-setlists.json`

The set-list route returns 404 when that date was never archived.
