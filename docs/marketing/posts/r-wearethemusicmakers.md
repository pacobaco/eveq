# r/WeAreTheMusicMakers draft

Check the subreddit rules before posting. If self-promo is limited, put this in the allowed thread and lead with the how-to.

---

**Title:** How I run a daily live guitar night on a page I control (player, Discord, archive, OBS overlays)

**Body:**

I wanted a live night that lived on my own page instead of only inside a platform UI. The setup I use:

1. Encode in OBS (or a phone encoder if I am away from the desk).
2. Point a small Next.js app at the channel: YouTube, Twitch, Kick, Owncast, or an HLS URL.
3. Put the player on `/live`. Outside the scheduled window it shows a countdown, then the latest replay if one exists.
4. Chat stays on Discord. The site can show a read-only view when a bot is configured, or just a join card.
5. After the night, an archive job can save the replay and the chat transcript.
6. OBS browser sources load `/live/overlay/now-playing` and `/live/overlay/gear`.

The app is called eveq. Live routes stay off until `LIVE_SESSIONS_ENABLED` is set. If the stream id is missing, the page says the player is not configured. It does not invent a broadcast.

I also keep a landing page that says Own your stage, with the same `/embed/player` route in an iframe. If live sessions are off, that embed stays dark instead of 404ing the whole home page.

Public URL if you want to look: YOUR_PUBLIC_URL

Happy to answer setup questions: channel ids, OBS browser sources, Discord invite vs bot chat.

I am the person who built this. Not posting view counts or "musicians love this" claims.
