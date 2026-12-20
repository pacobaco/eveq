# Any Node host

```bash
npm install
npm run build
npm start
```

`next start` listens on port 3000 by default. Put a reverse proxy in front for TLS.

Example cron (host clock, UTC):

```
0 4 * * * curl -fsS -H "Authorization: Bearer $LIVE_ARCHIVE_SECRET" https://live.example.com/api/live/archive
*/15 * * * * curl -fsS -H "Authorization: Bearer $LIVE_ADMIN_SECRET" https://live.example.com/api/live/going-live
```

Use your real host and secrets. The example URL is a placeholder.
