# Own your stage

eveq is a live-sessions kit for players who want the night on a page they control.

## Positioning

**Own your stage.**

You already have the guitar, the camera, and a room. eveq is the flyer, the player, the chat door, the archive box, and the OBS overlays. You set the channel. You keep the keys. The example stage in this repo is Johnny Babylon; any other brand can swap the name and the theme from env.

This is DIY infrastructure, not a rented club. The home page says so in public. Live routes stay closed until `LIVE_SESSIONS_ENABLED` is set. Missing stream or chat settings degrade instead of inventing a show.

## Short manifesto

1. The room is yours. The camera is yours. The night is yours.
2. Renting a stage from a platform is optional. Owning the page, the overlay, and the archive is the point.
3. Set the channel. Keep the keys. If the stream is dark, the page says so.
4. No fake crowd. No invented numbers. No landlord copy on the flyer.
5. Cut, paste, go live. Then keep the tape.

## What the kit actually does

- `/` — zine landing page with this manifesto and a live embed
- `/embed/player` — the same player route the landing page frames
- `/live` — scheduled session, player, Discord chat or join card
- `/live/archive` — saved replays
- `/live/overlay/now-playing` and `/live/overlay/gear` — OBS browser sources
- A "powered by eveq" badge on overlays and the site footer, on by default, off when `EVEQ_POWERED_BY_BADGE` is `false`

Channel config uses the existing stream env vars (`LIVE_STREAM_PLATFORM`, `LIVE_YOUTUBE_CHANNEL_ID`, and the Twitch / Kick / Owncast / HLS equivalents). See [configuration.md](../configuration.md).

## Voice

- Direct, cut-and-paste, gold on black.
- How-to first. No unsourced stats. No invented session history.
- Do not auto-post. Drafts in [posts/](posts/) are for the owner to paste himself.
- Public copy uses the configured brand URL. Hosted preview hostnames stay out of user-facing text.

## Badge

The badge reads `powered by eveq` and links to `/`. Leave `EVEQ_POWERED_BY_BADGE` unset to keep it on. Set it to `false`, `0`, `no`, or `off` to hide it on overlays and in the footer.
