# Windows PC setup

This is the primary eveq-bridge host. OBS, MIDI, Stream Deck HTTP buttons, and the local Hue bridge all run on the same PC as the encoder.

## Easy path

1. Deploy eveq and finish `/setup`, including the Screen scene name.
2. Download the unsigned Windows helper artifact from the GitHub release workflow (`eveq Helper` portable or installer).
3. Open the helper, paste the eveq URL and pairing code, optionally paste the OBS websocket password, and click **Detect OBS**.
4. In OBS, add a `Screen` scene with **Display Capture** or **Window Capture**. See [screen-cast.md](../features/screen-cast.md).
5. On a phone, open `/control` and use the browser menu to install or add to Home Screen.

The release artifacts are unsigned. Windows SmartScreen may warn on first launch. Code signing is an optional later step if you obtain a certificate; this repo does not include one.

The Node bridge (`npm run bridge`) remains available if you prefer the command line.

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

Map notes and CC values in a JSON file. See `config/midi-mapping.example.json`. Note `63` in the example cuts to the `Screen` scene.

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

In eveq Helper, enable **Start at login**. For the Node bridge, use Task Scheduler: trigger **At log on**, action `npm run bridge` in the eveq checkout, start in that folder. Store secrets in the task environment or a local `.env` that is gitignored.

See [mac.md](mac.md) for the Mac equivalent.
