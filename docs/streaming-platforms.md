# Streaming platforms

eveq embeds a player. OBS or a mobile encoder still sends the stream to the platform. eveq never receives the stream key.

| Platform | Cost | Embed in eveq | Replay lookup | Notes |
|---|---|---|---|---|
| YouTube Live | Free platform tier for eligible channels | Channel live iframe or video id | Yes, when `YOUTUBE_API_KEY` and channel id are set | Default. Encoder live is documented separately from the YouTube mobile app. |
| Twitch | Free platform tier | `player.twitch.tv` with `parent=` | No automatic lookup. Store a VOD URL on archive if you have one. | Parent hosts come from the request host, brand host, localhost, and the embed allowlist. |
| Kick | Free platform tier | `player.kick.com/{channel}` | No | Kick documents RTMP encoder settings, including CBR. |
| Owncast | Self-hosted; you pay for the server | `{LIVE_OWNCAST_URL}/embed/video` | No | Optional `/api/status` live check. |
| HLS | Depends on your origin | `hls.js` or native HLS | No | Optional poster. |

Paid services such as Mux, Cloudflare Stream, or Amazon IVS are not built in. You can still point `LIVE_STREAM_PLATFORM=hls` at an HLS URL those services provide.

## Multistreaming

[Aitum Multistream](https://aitum.tv/) is an OBS plugin that sends one OBS program to more than one destination. eveq still embeds one primary platform. Use `LIVE_STREAM_FALLBACK_PLATFORM` only as a player fallback when the primary reports offline.

## Sources

- [YouTube encoder live](https://support.google.com/youtube/answer/2907883)
- [Twitch video broadcast](https://dev.twitch.tv/docs/video-broadcast/)
- [Kick encoder help](https://help.kick.com/en/articles/14994318-obs-or-streamlabs-not-connecting-to-kick)
- [Aitum Multistream install](https://multi.aitum.help/getting-started/howtoinstall.html)
