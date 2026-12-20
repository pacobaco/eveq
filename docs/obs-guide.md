# OBS guide

## Browser sources

1. In OBS: Settings → Stream. Choose the platform and paste the stream key from that platform. eveq never sees this key.
2. Add Browser Source URLs for `/live/overlay/now-playing` and `/live/overlay/gear`. A common canvas size is 1920×1080.
3. Enable the overlay pages by setting `LIVE_SESSIONS_ENABLED`.

## Scene ideas

These are layout ideas, not required scenes:

- Wide room: camera plus guitar, gear overlay in a corner
- Guitar close: tighter crop, now-playing overlay
- Break: still image, stream still running

Name scenes exactly as they appear in MIDI or HTTP mappings if you use the bridge.

## Two-camera switching

OBS can switch scenes by itself. Advanced Scene Switcher is a separate OBS plugin; install it from its own project if you want automatic two-camera cuts. Typical idea: switch to the close camera when that scene’s audio is active, otherwise stay on the wide camera. Confirm the plugin’s current docs before relying on it in a show.

The eveq OBS adapter can also switch scenes from MIDI or HTTP.

## Audio filters

In OBS, add filters on the guitar or mic source as needed: noise suppression, compressor, limiter. Exact settings depend on the room and interface. eveq does not ship audio presets.

## Replay buffer

Enable Settings → Output → Replay Buffer in OBS. The bridge `replay.save` action calls `SaveReplayBuffer`. eveq overlays do not save the buffer by themselves.

## Sources

- [OBS remote control / websocket](https://obsproject.com/kb/remote-control-guide)
- [OBS download](https://obsproject.com/download/)
