# Deploy on Vercel

1. Import the eveq repo.
2. Set env vars from [configuration.md](../configuration.md).
3. Set `CRON_SECRET` or `LIVE_ARCHIVE_SECRET` so cron requests authorize.
4. Deploy.

`vercel.json` already lists the archive and going-live crons.

Set `EVEQ_BRAND_URL` to the public hostname you want in copy. Do not put a hosted preview hostname in user-facing text.
