# Security

- Secrets stay server-side: Discord bot token, YouTube API key, archive/admin/overlay/bridge secrets, database URLs, Hue username, OBS websocket password.
- `/live/admin`, overlays, `/embed/*`, `/control`, and `/setup` are noindex.
- `/setup` never writes secrets to disk and does not show secret values after they are generated.
- Embed iframes default to same origin. Other parents need `EVEQ_EMBED_ALLOWED_ORIGINS`.
- Public JSON is read-only and uses the same allowlist.
- Admin and bridge routes 404 when their secrets are unset.
- The bridge binds to localhost by default and never posts to YouTube, X, or other social platforms.
- Bridge logs redact secret-looking fields.
- Do not commit `.env.local` or `eveq-bridge.config.json`.
- The native iOS app stores the control token and platform stream key in Keychain only. The broadcast extension reads the stream key through a Keychain access group, not App Group plain text.

See also [SECURITY.md](../SECURITY.md) and [hardware/index.md](hardware/index.md).
