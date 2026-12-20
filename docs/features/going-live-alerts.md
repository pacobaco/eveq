# Going-live alerts

`GET` or `POST /api/live/going-live` with the admin bearer secret.

GET records an announcement only while the daily window is live. POST from `/live/admin` can record it when you actually start.

If `DISCORD_LIVE_WEBHOOK_URL` is set, the first successful announcement posts one Discord message. Later calls for the same session are no-ops.

`/live/admin` shows copy for a YouTube community post and an X post. eveq never posts to YouTube or X.
