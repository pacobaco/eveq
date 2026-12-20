# Migration plan for johnnybabylon-site

Do this later. This repository does not change johnnybabylon-site. That site keeps serving `/live` until a planned switchover.

Source of the extract: johnnybabylon-site `main` at `721a54d5b1f3507d1b92451128ec8e41712f757f` (PRs #47 and #48), documented in `docs/live-sessions.md`.

## What already lives here

- Pages: `/live`, `/live/archive`, `/live/archive/[id]`, `/live/lessons`, `/live/lessons/[slug]`, `/live/admin`, `/live/overlay/now-playing`, `/live/overlay/gear`
- Embeds: `/embed/player`, `/embed/chat`, `/embed/archive`, `public/embed.js`
- APIs: `/api/live/chat`, `/api/live/archive`, `/api/live/setlist`, `/api/live/going-live`, `/api/live/overlay`, `/api/live/admin`
- Public JSON: `/api/public/status`, `/api/public/schedule`, `/api/public/archive`
- Helpers: `packages/live-sessions` (`lib/live/*` and live React components)
- Schema: `db/live.sql`
- Tests: `tests/live-sessions.test.ts`

## What johnnybabylon-site would remove later

After traffic is pointed at this app:

- `app/live/**`
- `app/api/live/**`
- `lib/live/**`
- `components/Live*.tsx`, `components/NowPlayingOverlay.tsx`, `components/GearOverlay.tsx`, `components/OverlayPoll.tsx`, `components/OverlayShell.tsx`
- `db/live.sql`
- `data/live-lessons.json` and `docs/live-lesson-template.json` (move the real lesson file here first)
- Live cron entries in `vercel.json`
- Live env vars from the site host, once they are set on this app
- Live nav special-case, i18n live strings, sitemap/robots live paths, and `tests/live-sessions.test.ts`

Keep on johnnybabylon-site until the switch: the Live nav link, i18n copy, and the current pages.

## What johnnybabylon-site would add later

Pick one:

1. **Rewrite** `/live`, `/live/:path*`, and `/api/live/:path*` to this app so URLs stay on johnnybabylon.com.
2. **iframe / script embed** of `/embed/player`, `/embed/chat`, and `/embed/archive` on a host `/live` page.
3. **Link out** to the standalone live host.

Also:

- Copy production env vars to this app, including Postgres if archives already live there.
- Set `LIVE_BRAND_NAME`, `LIVE_BRAND_URL`, `LIVE_THEME=johnny-babylon`, lesson and Studio Vault URLs.
- Set `LIVE_EMBED_ALLOWED_ORIGINS` to the johnnybabylon.com origins.
- Point OBS browser sources at this app's overlay URLs.
- Move Vercel Cron for archive and going-live to this project, then remove those crons from johnnybabylon-site.

## What did not separate cleanly

- i18n: johnnybabylon-site live pages used locale routing and translated strings. This app is English-only. Host-site translations stay on johnnybabylon-site until a later i18n pass.
- Site chrome: NightSky, GlyphRule, PWA, hub access, and the full marketing nav stayed on johnnybabylon-site. This app has a small live nav.
- `tokensMatch` lived in `lib/notify/store.ts`. This repo has its own copy.
- Twitch `parent` was the marketing site hostname. This app also adds brand URL, app URL, and embed origins so a framed player can work.
- Lesson booking and Studio Vault were internal `/lessons` and `/studio` routes. Here they are absolute URLs from brand config.
- Shared Postgres: notify lists and live tables used the same `POSTGRES_URL`. After the split, give this app its own database or keep sharing the live tables only.
