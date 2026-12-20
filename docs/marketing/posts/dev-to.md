# dev.to draft

Paste as a new post. Tags that fit: `nextjs`, `obs`, `webdev`, `showdev` if the community uses that tag.

---

**Title:** Own your stage: a standalone live-sessions app with embeds and OBS overlays

**Body:**

I extracted a live-sessions module into a standalone Next.js app called eveq. The goal is simple: a player who already streams from OBS should be able to put the night on a page they control.

## What it serves

- `/` — landing page with the Own your stage manifesto and an iframe of `/embed/player`
- `/live` — scheduled session, player, Discord chat or join card
- `/embed/player`, `/embed/chat`, `/embed/archive` — iframe embeds
- `/live/overlay/now-playing` and `/live/overlay/gear` — OBS browser sources
- `/api/public/status`, `/schedule`, `/archive` — read-only JSON, CORS limited to an allowlist

## Flags and degradation

`LIVE_SESSIONS_ENABLED` keeps `/live`, overlays, embeds, and admin closed until you turn it on. The home page still renders. If live sessions are off, the landing embed shows a fallback instead of framing a 404.

Stream providers: YouTube, Twitch, Kick, Owncast, HLS. If the selected provider has no id or URL, the player says it is not configured.

A "powered by eveq" badge appears on overlays and in the site footer. It is on by default. `EVEQ_POWERED_BY_BADGE=false` hides it.

## Brand

Name, public URL, and theme come from env. Johnny Babylon is the example brand (`EVEQ_THEME=johnny-babylon`). Public copy uses the configured hostname.

## What it does not do

- It does not auto-post to YouTube or X. Admin copy is for a human to paste.
- It does not invent archive rows when no replay id is available.
- Live secrets stay server-only.

Public URL: YOUR_PUBLIC_URL

If you run a similar OBS + site setup, I am interested in how you handle overlays and archive jobs. This post is a write-up of the app, not a metrics report.
