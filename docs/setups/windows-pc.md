# Windows PC setup

This is the primary eveq-bridge host. OBS, MIDI, Stream Deck HTTP buttons, and the local Hue bridge all run on the same PC as the encoder.

## OBS

1. Install OBS Studio for Windows 10 or 11 ([OBS download](https://obsproject.com/download/)).
2. Open **Tools → WebSocket Server Settings**. Enable the server and authentication. Default port 4455 ([OBS remote control guide](https://obsproject.com/kb/remote-control-guide)).
3. Set `OBS_WEBSOCKET_PASSWORD` in the environment that starts the bridge.
4. Add Browser Sources for `/live/overlay/now-playing` and `/live/overlay/gear`.

## Cameras and audio

- USB webcams and capture cards appear as OBS Video Capture Devices.
- iPhone: Continuity Camera is a Mac feature, not a Windows feature ([Apple Support](https://support.apple.com/en-us/102546)). On Windows use Camo, DroidCam, or a capture card.
- iPad: Camo or DroidCam, then an OBS source.
- Class-compliant USB audio interfaces appear as Windows audio devices. Select them in OBS.

## MIDI

Install any vendor driver the controller requires. The MIDI adapter uses `easymidi`. If the native module cannot load, the adapter logs that no device is open.

Map notes and CC values in a JSON file. See `config/midi-mapping.example.json`.

## Bridge

```bat
npm install
copy eveq-bridge.config.example.json eveq-bridge.config.json
set EVEQ_BRIDGE_SECRET=
set OBS_WEBSOCKET_PASSWORD=
npm run bridge
```

Keep the HTTP adapter on `127.0.0.1`. Stream Deck **Website** or **API request** buttons can POST to `http://127.0.0.1:4488/action` with `Authorization: Bearer <EVEQ_BRIDGE_LOCAL_SECRET>`.

## Launch at login

Use Task Scheduler: trigger **At log on**, action `npm run bridge` in the eveq checkout, start in that folder. Store secrets in the task environment or a local `.env` that is gitignored.

See [mac.md](mac.md) for the Mac equivalent.
