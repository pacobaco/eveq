# iOS-only setup (no computer encoder)

OBS Studio is not available on iPhone or iPad. The OBS project says mobile development is outside its current scope ([Mobile Streaming Apps](https://obsproject.com/kb/mobile-streaming-apps)). Use a mobile encoder instead.

## Stream with a stream key

The native eveq app in `apps/ios` can publish the device camera or a ReplayKit screen broadcast. See [ios-app.md](../ios-app.md). [Larix Broadcaster](https://softvelum.com/larix/ios/) and [PRISM Live Studio](https://guide.prismlive.com/mobile/help-and-faq/live-streaming) can also publish RTMP/RTMPS to YouTube, Twitch, and custom destinations such as Kick.

1. Enable live streaming on the destination platform.
2. Copy the server URL and stream key from that platform’s dashboard.
3. Paste them into the mobile app. Larix uses one connection URL: server plus key ([Larix docs](https://softvelum.com/larix/docs/)).
4. Start the stream from the phone.

YouTube’s encoder path is documented separately from the YouTube mobile app ([encoder live](https://support.google.com/youtube/answer/2907883), [getting started](https://support.google.com/youtube/answer/2474026)). The YouTube **mobile app** live feature requires at least 50 subscribers, a verified channel, and no recent live-streaming restrictions ([mobile live](https://support.google.com/youtube/answer/9228390)). A stream-key app uses the encoder path, so it does not use that mobile-app subscriber gate. Channel verification and YouTube’s other live rules still apply.

Kick documents RTMP encoder requirements, including H.264 and CBR ([Kick help](https://help.kick.com/en/articles/14994318-obs-or-streamlabs-not-connecting-to-kick)). Twitch documents RTMP ingest and stream keys ([Twitch video broadcast](https://dev.twitch.tv/docs/video-broadcast/)).

## Audio

USB-C iPhone and iPad models can use class-compliant USB audio interfaces. Apple documents USB audio devices on iPhone and iPad ([TN3190](https://developer.apple.com/documentation/technotes/tn3190-usb-audio-device-design-considerations)) and USB-C iPad connections for audio interfaces ([Apple Support](https://support.apple.com/en-ie/108894)). Bus-powered interfaces may need a powered hub.

## Limits

- One phone is usually one camera at a time. Front/back switching is available in Larix; multi-camera mixing is limited compared with OBS.
- eveq overlays are browser pages meant for OBS Browser Source. A phone encoder cannot host those overlays unless the app itself supports a browser overlay.
- eveq-bridge needs Node on a computer. It does not run on iOS.
- The eveq `/live` page can still embed the YouTube, Twitch, or Kick player after the phone is live, once the matching platform env vars are set.
- Open `/control` in Safari and use **Add to Home Screen** for Go Live (field), Stop, and status. Screen-cast needs OBS on a computer.

See [all-mobile.md](all-mobile.md) for two-phone setups.
