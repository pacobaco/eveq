# Embed on another site

The live app can be framed or queried from a host such as `https://www.johnnybabylon.com`. Other origins are denied until they are listed.

Set:

```bash
LIVE_EMBED_ALLOWED_ORIGINS=https://www.johnnybabylon.com,https://johnnybabylon.com
```

Default: same origin only.

## iframe

```html
<iframe
  src="https://live.example.com/embed/player"
  title="Live player"
  style="width:100%;height:420px;border:0"
  loading="lazy"
  referrerpolicy="strict-origin-when-cross-origin"
></iframe>
```

Embed routes:

- `/embed/player` — live player or countdown
- `/embed/chat` — read-only Discord chat, or the invite card
- `/embed/archive` — archive list

These routes send `Content-Security-Policy: frame-ancestors 'self' …allowlist…` and are `noindex`.

Each embed page posts `{ type: "babylon-live:resize", height }` to the parent.

## Script loader

```html
<div data-babylon-live="player"></div>
<div data-babylon-live="chat"></div>
<div data-babylon-live="archive"></div>
<script src="https://live.example.com/embed.js" data-origin="https://live.example.com" async></script>
```

`public/embed.js` mounts one iframe per `[data-babylon-live]` node and resizes it from `postMessage`. The host page must be on the allowlist or the iframe stays blocked by `frame-ancestors`.

## Read-only JSON

CORS uses the same allowlist.

- `GET /api/public/status`
- `GET /api/public/schedule`
- `GET /api/public/archive`

These routes never return Discord tokens, archive secrets, or chat transcripts. Archive JSON lists session id, date, title, replay URL, duration, platform, and chat count.

## Next.js rewrite from johnnybabylon.com

Until johnnybabylon-site is switched over, keep its current `/live` pages. Later, the host can rewrite live paths to this app so visitors stay on johnnybabylon.com:

```js
// johnnybabylon-site next.config.mjs — do not apply yet
async rewrites() {
  return [
    { source: "/live", destination: "https://live.example.com/live" },
    { source: "/live/:path*", destination: "https://live.example.com/live/:path*" },
    { source: "/api/live/:path*", destination: "https://live.example.com/api/live/:path*" },
  ];
}
```

Also allow the host origin in `LIVE_EMBED_ALLOWED_ORIGINS` if any page still iframes the player. Point `LIVE_BRAND_URL` at `https://www.johnnybabylon.com` so metadata and lesson links stay on the public site.

Replace `https://live.example.com` with the real public URL of this app. Do not put a preview hostname in user-facing copy.
