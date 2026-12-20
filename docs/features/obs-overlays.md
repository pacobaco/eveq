# OBS overlays

Browser-source pages, transparent background, noindex:

- `/live/overlay/now-playing` — title, key, BPM
- `/live/overlay/gear` — amp, pedals, tuner placeholder

Query params override stored values. `POST /api/live/overlay` updates stored values. Pages 404 while live sessions are off.

A "powered by eveq" badge sits on the overlay and links to the landing page. It is on by default. Set `EVEQ_POWERED_BY_BADGE=false` to hide it.

See [obs-guide.md](../obs-guide.md).
