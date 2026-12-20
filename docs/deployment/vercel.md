# Deploy on Vercel

Use the **Deploy your own** button in the [README](../../README.md), or:

1. Import the eveq repo.
2. Set env vars from [configuration.md](../configuration.md). `/setup` can generate a copy-ready snippet.
3. Set `CRON_SECRET` or `LIVE_ARCHIVE_SECRET` so cron requests authorize.
4. Deploy.

`vercel.json` already lists the archive and going-live crons.

Required to open live control after deploy:

- `LIVE_SESSIONS_ENABLED=true`
- `LIVE_STREAM_PLATFORM` and the matching channel or URL
- `EVEQ_CONTROL_TOKEN`
- `EVEQ_BRIDGE_SECRET` and `EVEQ_PAIRING_CODE` if you use the computer helper

Set `EVEQ_BRAND_URL` to the public hostname you want in copy. Do not put a hosted preview hostname in user-facing text.
