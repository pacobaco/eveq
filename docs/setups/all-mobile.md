# All-mobile setup (iOS and Android)

Use this when the only cameras are phones or tablets. OBS is not available on iOS or Android as an official OBS Studio build ([OBS mobile apps note](https://obsproject.com/kb/mobile-streaming-apps)).

## One phone

Follow [ios-only.md](ios-only.md). Android can use the same stream-key apps: Larix Broadcaster and PRISM Live Studio are listed for mobile streaming, and Larix documents Android support ([Larix](https://softvelum.com/larix/)).

YouTube’s own mobile app live feature has a subscriber requirement ([YouTube Help](https://support.google.com/youtube/answer/9228390)). Stream-key apps use the encoder workflow instead.

## Two phones

Common pattern:

1. Phone A encodes the program stream to YouTube, Twitch, or Kick.
2. Phone B is a second camera. Options:
   - Run a second encoder only if the platform allows a backup ingest. Do not assume every platform does.
   - Send phone B into a hardware switcher, then encode the switcher’s program output from phone A or a dedicated encoder.
   - Use an app that can take a second camera or RTMP overlay if that app documents it. PRISM documents an RTMP overlay ingest on mobile ([PRISM RTMP overlay](https://guide.prismlive.com/mobile/guides/widgets-and-effects/rtmp-overlay-widget/using-rtmp-overlay)).

A hardware switcher (for example an HDMI switcher with a USB or HDMI program out) keeps cuts off the phones. Confirm the switcher’s output works with your encoder before the session.

## Battery and heat

Phones encoding live video get warm and drain quickly. Keep them on power, out of direct sun, and stop the stream if the device throttles. DroidCam’s own usage notes recommend keeping a phone camera powered for the same reason ([DroidCam OBS usage](https://dev47apps.com/obs/usage.html)).

## eveq limits on mobile-only rigs

- `/live` can still show the platform player if the channel or video id is configured.
- OBS overlays and eveq-bridge need a computer.
- Discord chat on `/live` still works from the eveq host; the phone encoder does not replace that page.
- `/control` can be installed on the Home Screen for field Go Live and Stop. The Screen button needs an OBS Screen scene on a computer.

## Sources

- [OBS mobile streaming apps](https://obsproject.com/kb/mobile-streaming-apps)
- [YouTube mobile live](https://support.google.com/youtube/answer/9228390)
- [YouTube encoder live](https://support.google.com/youtube/answer/2907883)
- [Larix Broadcaster](https://softvelum.com/larix/)
- [PRISM Live Studio streaming](https://guide.prismlive.com/mobile/help-and-faq/live-streaming)
