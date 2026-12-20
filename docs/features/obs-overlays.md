# OBS overlays

Browser-source pages, transparent background, noindex:

- `/live/overlay/now-playing` — title, key, BPM
- `/live/overlay/gear` — amp, pedals, tuner placeholder

Query params override stored values. `POST /api/live/overlay` updates stored values. Pages 404 while live sessions are off.

See [obs-guide.md](../obs-guide.md).
