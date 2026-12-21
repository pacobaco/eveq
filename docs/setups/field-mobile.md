# Field mobile setup

Field mode is for a phone encoder with no OBS PC. eveq marks the session live, prepares going-live copy, and posts to Discord only when `DISCORD_LIVE_WEBHOOK_URL` is set. It never posts to YouTube or X. The phone app still sends the stream with the platform stream key.

## Apps

- The native eveq app can encode the camera or a screen broadcast. Store the stream key in Keychain. See [ios-app.md](../ios-app.md).
- [Larix Broadcaster](https://softvelum.com/larix/) publishes RTMP/RTMPS. Combine the platform server URL and stream key ([Larix docs](https://softvelum.com/larix/docs/)).
- [PRISM Live Studio](https://guide.prismlive.com/mobile/help-and-faq/live-streaming) supports platform login or custom RTMP with a stream key from the destination.

YouTube encoder live is separate from the YouTube mobile app ([encoder](https://support.google.com/youtube/answer/2907883), [mobile app](https://support.google.com/youtube/answer/9228390)).

## 720p30 on cellular

Use these as starting points, then test on the actual uplink:

- PRISM’s official mobile guide lists **720p at 2–4 Mbps** and recommends **30 fps** for most live broadcasts ([PRISM live streaming FAQ](https://guide.prismlive.com/mobile/help-and-faq/live-streaming)).
- PRISM’s stability notes say 720p is typically more stable than 1080p, and 30 fps more stable than 60 fps ([PRISM stability tips](https://guide.prismlive.com/mobile/guides/error-solution/performance/10-tips-for-better-stability-and-quality)).
- YouTube’s encoder table lists 720p30 H.264 at a **3 Mbps minimum** and **8 Mbps recommended** ([YouTube encoder settings](https://support.google.com/youtube/answer/2853702)). On cellular, stay inside what the uplink can hold. A 2.5–4 Mbps target sits near YouTube’s published minimum and inside PRISM’s 720p range. It is below YouTube’s recommended 8 Mbps.

Leave about 20% upload headroom when you can measure it ([YouTube streaming tips](https://support.google.com/youtube/answer/2853856)).

## Adaptive bitrate

- Larix documents adaptive bitrate modes: logarithmic descend, ladder ascend, and hybrid, plus optional variable FPS ([Larix FAQ](https://softvelum.com/larix/faq/)).
- PRISM documents Adaptive Bitrate Publish, on by default, and a 4000 kbps recommendation for 720p when you set a fixed quality target ([PRISM adaptive bitrate](https://guide.prismlive.com/mobile/guides/streaming/configuration/setting-adaptive-bitrate)).

Turn adaptive bitrate on for cellular.

## USB-C audio

USB-C iPhone and iPad models can use class-compliant USB audio interfaces. Apple documents USB audio on iPhone and iPad ([TN3190](https://developer.apple.com/documentation/technotes/tn3190-usb-audio-device-design-considerations)) and USB-C iPad audio interfaces ([Apple Support](https://support.apple.com/en-ie/108894)). Bus-powered interfaces may need a powered hub.

## Power and heat

PRISM notes that higher resolutions can heat the device during long broadcasts. Keep the phone on power, out of direct sun, and drop resolution or frame rate if it throttles.

## eveq field control

See [apple-shortcuts.md](../integrations/apple-shortcuts.md) for **Go Live (Field)** and **End Field Session**. The `/control` home-screen panel can start and stop field mode after you unlock it with the control token.
