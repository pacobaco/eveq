# Player

`/live` shows the player only during the scheduled window. Outside that window it shows a countdown and the latest archived session if one exists.

## Providers

Set `LIVE_STREAM_PLATFORM`.

### youtube

- `LIVE_YOUTUBE_CHANNEL_ID` builds `https://www.youtube.com/embed/live_stream?channel=…`
- `LIVE_YOUTUBE_VIDEO_ID` or a looked-up live id builds a video embed
- Replay lookup uses the YouTube Data API when the key is set

### twitch

- `LIVE_TWITCH_CHANNEL`
- Embed URL includes `parent=` for the request host, brand host, localhost, and allowlisted embed hosts

### kick

- `LIVE_KICK_CHANNEL`
- Embed: `https://player.kick.com/{channel}`

### owncast

- `LIVE_OWNCAST_URL` (https, or http on localhost)
- Embed: `{url}/embed/video`
- Live check: `{url}/api/status` when reachable

### hls

- `LIVE_HLS_URL`
- Optional `LIVE_HLS_POSTER`
- Played with hls.js, or native HLS in Safari

## Fallback

If `LIVE_STREAM_FALLBACK_PLATFORM` is set and the primary provider reports `offline`, eveq builds the fallback embed. Unknown status keeps the primary.

## Unconfigured

If the selected provider has no id or URL, the page says the player is not configured. Countdown and archive still work.
