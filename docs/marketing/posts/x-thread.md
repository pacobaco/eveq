# X thread draft

Post these yourself, in order. Each line is meant to stand as one post. Replace `YOUR_PUBLIC_URL` before you paste. Do not add stats.

---

1/ Own your stage.

I wanted the live night on a page I control: player, Discord door, archive, OBS overlays. The kit is called eveq.

2/ The home page is a zine flyer: gold on black, short manifesto, and a live embed that uses `/embed/player`.

If live sessions are off, the embed stays dark. The rest of the page still works.

3/ `/live` stays closed until `LIVE_SESSIONS_ENABLED` is set. Channel config is env vars: YouTube, Twitch, Kick, Owncast, or HLS.

Missing ids degrade. The page says the player is not configured.

4/ Chat stays on Discord. Optional read-only view if a bot is configured. Otherwise a join card.

5/ OBS browser sources:
`/live/overlay/now-playing`
`/live/overlay/gear`

Transparent background. Query params can set title, key, BPM, amp, pedals.

6/ A "powered by eveq" badge sits on the overlay and in the footer. On by default. `EVEQ_POWERED_BY_BADGE=false` hides it.

7/ Nothing here auto-posts to YouTube or X. Going-live copy is for a human to paste.

8/ Example stage in the repo is Johnny Babylon. Swap the brand from env if it is your night.

YOUR_PUBLIC_URL
