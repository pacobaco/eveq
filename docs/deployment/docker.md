# Docker

```bash
docker build -t eveq .
docker run --rm -p 3000:3000 --env-file .env.local eveq
```

The image uses Next.js standalone output. JSON fallback files live under `/app/data` unless you set a database URL.

Minimum env to open live pages and the home-screen panel:

```bash
LIVE_SESSIONS_ENABLED=true
LIVE_STREAM_PLATFORM=youtube
LIVE_YOUTUBE_CHANNEL_ID=UCabcdefghijklmnopqrstuv
EVEQ_CONTROL_TOKEN=
EVEQ_BRIDGE_SECRET=
EVEQ_PAIRING_CODE=
```

Use values from `/setup`. Do not commit `.env.local`.

Schedule archive and going-live with your host’s cron, calling the API with the bearer secret.
