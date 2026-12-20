# Security

- Secrets stay server-side: Discord bot token, YouTube API key, archive/admin/overlay/bridge secrets, database URLs, Hue username, OBS websocket password.
- `/live/admin`, overlays, and `/embed/*` are noindex.
- Embed iframes default to same origin. Other parents need `EVEQ_EMBED_ALLOWED_ORIGINS`.
- Public JSON is read-only and uses the same allowlist.
- Admin and bridge routes 404 when their secrets are unset.
- The bridge binds to localhost by default and never posts to YouTube, X, or other social platforms.
- Bridge logs redact secret-looking fields.
- Do not commit `.env.local` or `eveq-bridge.config.json`.

See also [SECURITY.md](../SECURITY.md) and [hardware/index.md](hardware/index.md).
