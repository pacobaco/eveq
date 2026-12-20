# Embedding

## Allowlist

`EVEQ_EMBED_ALLOWED_ORIGINS` is a comma-separated list of origins. Empty means only the eveq origin may frame `/embed/*` or call `/api/public/*` from another site.

## Iframes

```html
<iframe src="https://live.example.com/embed/player" title="Live player"></iframe>
<iframe src="https://live.example.com/embed/chat" title="Live chat"></iframe>
<iframe src="https://live.example.com/embed/archive" title="Archive"></iframe>
```

`https://live.example.com` is a placeholder host.

## Script loader

```html
<div data-eveq="player"></div>
<div data-eveq="chat"></div>
<script src="https://live.example.com/embed.js" data-eveq-origin="https://live.example.com"></script>
```

## postMessage protocol

- Embed page → parent: `{ type: "eveq:resize", height: number }`
- Parent → embed: `{ type: "eveq:hello" }` (optional)
- The loader accepts messages only from the eveq origin and only from that iframe’s `contentWindow`

## Next.js rewrite

On the host site:

```js
async rewrites() {
  return [{ source: "/live/:path*", destination: "https://live.example.com/live/:path*" }];
}
```

Twitch embeds need the host page hostname in `parent=`. Add that origin to the allowlist.

## WordPress

Add a Custom HTML block with the iframe or the script loader. Allow the eveq origin in any security plugin that restricts iframes.

## CORS JSON

```bash
curl -H "Origin: https://www.example.com" https://live.example.com/api/public/status
```

The example origins are placeholders.
