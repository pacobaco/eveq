# r/obs draft

Check r/obs rules before posting. This is a how-to for browser-source overlays, not a plugin drop.

---

**Title:** Browser-source overlays for a guitar stream: now playing + gear, transparent background

**Body:**

I needed two OBS browser sources that stay readable on a dark scene and do not require a custom dock.

**Now playing**

- URL: `YOUR_PUBLIC_URL/live/overlay/now-playing`
- Shows title, key, BPM
- Query params override stored values, for example `?title=Night+riff&key=E+minor&bpm=92`
- `POST /api/live/overlay` can update the stored values if you set the overlay secret

**Gear**

- URL: `YOUR_PUBLIC_URL/live/overlay/gear`
- Amp, pedal chain, tuner placeholder

Both pages are transparent, noindex, and 404 while live sessions are off (`LIVE_SESSIONS_ENABLED`).

A small "powered by eveq" badge sits in the corner and links to the landing page. Set `EVEQ_POWERED_BY_BADGE=false` if you do not want it on the stream.

The same app also serves `/live` and `/embed/player` if you want the player on a site you control. Channel config is env vars: YouTube channel id, Twitch/Kick name, Owncast URL, or HLS.

I built this. No download counts, no "best overlay" claims. Ask if a browser source is not loading; the usual causes are the live flag being off, or the overlay URL missing the host.
