# Migration from johnnybabylon-site

Do not change johnnybabylon-site in this step. It keeps serving `/live` until a later switchover.

## What eveq extracted

Live pages, API routes, `lib/live/*`, live components, `db/live.sql`, empty lessons file, and the live tests.

## Later switchover (not done here)

On johnnybabylon-site, after eveq is hosted:

1. Remove or stop linking the in-repo live pages, APIs, and `lib/live`.
2. Point `/live` at the hosted eveq app with a rewrite, iframe, or `embed.js`.
3. Move live env vars to the eveq host.
4. Keep Discord, YouTube, and storage credentials server-side.

Until then, both can exist. Only one should run the archive cron against the same store.
