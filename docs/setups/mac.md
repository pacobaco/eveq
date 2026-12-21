# macOS setup (Apple Silicon and Intel)

eveq-bridge is a Node process. It runs on Apple Silicon and Intel Macs. OBS Studio itself ships separate macOS installers for each architecture ([OBS download](https://obsproject.com/download/)).

## Easy path

1. Deploy eveq and finish `/setup`, including the Screen scene name.
2. Download the unsigned macOS helper artifact from the GitHub release workflow.
3. Open the helper from the menu bar, paste the eveq URL and pairing code, and click **Detect OBS**.
4. In OBS, add a `Screen` scene with **Display Capture** or **Window Capture**. macOS will ask for Screen Recording permission. See [screen-cast.md](../features/screen-cast.md).
5. On iPhone or iPad, open `/control` in Safari, tap Share, then **Add to Home Screen**.

The release artifacts are unsigned. Gatekeeper may block the first launch; open the app from the Finder context menu if you trust the build. Code signing and notarization are optional later steps if you obtain an Apple Developer certificate; this repo does not include one.

The Node bridge (`npm run bridge`) remains available if you prefer the command line.

## OBS

1. Install OBS Studio 28 or later. Official macOS builds require macOS 13 or newer.
2. Open **Tools → WebSocket Server Settings** (OBS also labels this **obs-websocket Settings**). Enable the server and keep authentication on. Default port is 4455. See the [OBS remote control guide](https://obsproject.com/kb/remote-control-guide).
3. Put the password in `OBS_WEBSOCKET_PASSWORD`. Do not commit it.
4. Point `eveq-bridge.config.json` at `ws://127.0.0.1:4455`.

### Apple VT hardware encoder

OBS documents Apple VideoToolbox on both Apple Silicon and Intel Macs ([Hardware Encoding](https://obsproject.com/kb/hardware-encoding)):

- **Apple Silicon:** streaming with H.264 is supported. Recording can use H.264, HEVC, and Apple ProRes.
- **Intel:** OBS states streaming is not supported on Apple VT because those Macs lack the constant-bitrate mode most services require. Use x264 for streaming. Recording to H.264 is documented.

Kick’s help center also tells Mac streamers to use x264 when CBR is required ([Kick encoder help](https://help.kick.com/en/articles/14994318-obs-or-streamlabs-not-connecting-to-kick)).

## Cameras

- **iPhone Continuity Camera:** Apple documents this as an iPhone webcam for Mac. It is not an iPad webcam feature. Requirements include iPhone XR or later, iOS 16 or later, and macOS Ventura 13 or later ([Apple Support](https://support.apple.com/en-us/102546)). In OBS, add a Video Capture Device and choose the iPhone.
- **iPad:** Continuity Camera webcam mode is iPhone-only. Use [Camo Camera](https://camo.com/camera) or [DroidCam](https://dev47apps.com/obs/) and add that feed in OBS.
- DroidCam and ordinary webcams stay OBS sources. The eveq camera adapter is an experimental PTZ stub.

## Audio

Class-compliant USB audio interfaces work with macOS Core Audio. Apple’s USB audio technote covers Mac, iPad, and iPhone ([TN3190](https://developer.apple.com/documentation/technotes/tn3190-usb-audio-device-design-considerations)). Select the interface in OBS audio settings.

## MIDI permissions

Core MIDI is available to unsandboxed processes such as Terminal or a launch agent. Sandboxed Mac apps need MIDI entitlements ([Apple TN2312](https://developer.apple.com/library/archive/technotes/tn2312/_index.html)). eveq-bridge is not sandboxed. If a MIDI port does not appear:

1. Confirm the device in **Audio MIDI Setup**.
2. Run the bridge from Terminal so any OS prompt is visible.
3. If the native MIDI module failed to build, the MIDI adapter logs that no device is open and the rest of the bridge still runs.

## Bridge install

```bash
npm install
cp eveq-bridge.config.example.json eveq-bridge.config.json
export EVEQ_BRIDGE_SECRET=   # same value as the eveq host
export OBS_WEBSOCKET_PASSWORD=
npm run bridge
```

The bridge binds to `127.0.0.1` by default.

## Launch at login

In eveq Helper, enable **Start at login**. For the Node bridge, use a per-user launch agent ([Apple launchd jobs](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/CreatingLaunchdJobs.html)). Save `~/Library/LaunchAgents/com.eveq.bridge.plist` with your paths, then `launchctl load` it. Keep secrets in the plist only if the file is readable by your user alone, or load them from a local env file that is not committed.

See also [windows-pc.md](windows-pc.md) and [docs/hardware/index.md](../hardware/index.md).
