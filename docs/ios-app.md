# Native iOS and watchOS app

The native app lives in `apps/ios`. It pairs with an eveq host, runs the same control actions as Shortcuts, and can encode a field session from the iPhone or iPad camera or from a ReplayKit screen broadcast.

The web app never receives the platform stream key. The phone encoder sends RTMP or SRT straight to the destination you configure.

## What the app includes

- SwiftUI iPhone and iPad app
- Pairing with an eveq server URL and `EVEQ_CONTROL_TOKEN`
- Control panel: Go Live with a local countdown, Stop, Switch Camera, Save Replay, and status
- Field mode: device camera and microphone, or a **Screen** toggle for full-device broadcast
- HaishinKit over Swift Package Manager for RTMP/RTMPS and SRT
- Default encode: 720p30 with adaptive bitrate
- watchOS companion: one-tap Go Live, Stop, status, and a complication
- App Intents for Siri and Shortcuts: Go Live, Stop, Switch Camera, Start Screen Broadcast
- ReplayKit Broadcast Upload Extension (`eveq Screen`)

## Secrets

- The control token and the platform stream key are stored in Keychain only.
- The iOS app and the broadcast extension share those Keychain items through the `com.eveq.ios.shared` access group.
- Non-secret pairing and ingest settings (server URL, ingest URL without the key, protocol, countdown) are shared through the App Group `group.com.eveq.ios`.
- Do not paste a combined ingest URL that already contains the stream key into the ingest field. Enter the host URL and the key separately.
- The app does not log stream keys, control tokens, or publish URLs that contain a key.

## Build

You need a Mac with Xcode 26 or later. HaishinKit 2.3 requires that toolchain.

```bash
brew install xcodegen
cd apps/ios
xcodegen generate
open Eveq.xcodeproj
```

In Xcode:

1. Select the `Eveq` scheme.
2. Choose your development team on the `Eveq`, `EveqBroadcast`, `EveqWatch`, and `EveqWatchWidgets` targets.
3. Keep the App Group `group.com.eveq.ios` and the Keychain group `com.eveq.ios.shared` enabled on the app and the broadcast extension.
4. Run on an iPhone or iPad simulator for UI, or on a physical device for camera, microphone, and screen broadcast.

Continuous integration builds the same project for the iOS Simulator and watchOS Simulator on `macos-latest`. Those simulator builds target arm64 because HaishinKit’s libsrt binary does not ship an x86_64 simulator slice.

Simulator builds do not exercise the camera, microphone, ReplayKit picker, or a real RTMP/SRT ingest.

## Pair the app

1. Host eveq with `LIVE_SESSIONS_ENABLED=true` and `EVEQ_CONTROL_TOKEN` set.
2. Open the iOS app and enter the eveq origin, for example `https://live.example.com`.
3. Enter the control token. The app stores it in Keychain and checks `GET /api/control/status`.

Studio controls call:

- `POST /api/control/go-live`
- `POST /api/control/stop`
- `POST /api/control/switch-camera`
- `POST /api/control/save-replay`
- `GET /api/control/status`

Go Live on the control panel waits for the in-app countdown, then sends the studio command. The host still uses `EVEQ_GO_LIVE_COUNTDOWN_SECONDS` for the OBS Starting Soon delay.

## Field camera

1. In Settings, choose RTMP or SRT.
2. Enter the platform ingest URL without the stream key.
3. Enter the stream key. It is saved to Keychain.
4. Open Field, leave the toggle on **Camera**, and tap Go Live.

The encoder starts at 720p30 and uses HaishinKit adaptive bitrate. After the encoder connects, the app calls `POST /api/control/field-live/start`. Stop ends the encoder and calls `POST /api/control/field-live/stop`.

Switch Camera in field camera mode flips the front and back cameras. Studio Switch Camera still posts to the control API.

## Screen broadcast

Field mode has a **Screen** toggle. That path uses a ReplayKit Broadcast Upload Extension so the full device screen plus microphone can go to the same RTMP or SRT destination.

Start it in one of these ways:

1. In the app, switch Field to **Screen** and tap the system broadcast button (`RPSystemBroadcastPickerView`).
2. Open Control Center, long-press Screen Recording, and choose **eveq Screen**.
3. Run the **Start Screen Broadcast** shortcut or Siri phrase. iOS opens the app and presents the picker. The system still requires you to confirm. A shortcut cannot start a broadcast silently.

The extension reads the ingest URL from the App Group and the stream key from the shared Keychain group. It does not keep a plain-text copy of the key.

ReplayKit upload extensions have a tight memory limit, about 50 MB. The extension therefore:

- uses a manual passthrough mixer
- keeps a five-buffer input queue
- encodes H.264 with the hardware encoder
- targets 720p30 with adaptive bitrate

When the broadcast starts, the app marks the field session live. When the system capture ends, the app ends the field session.

Screen broadcast needs a physical device. The simulator is not a substitute for ReplayKit upload testing.

## Apple Watch

Install the iOS app first. The watch app is a companion.

- Pair on the watch with the same server URL and control token, or use the phone when it is reachable.
- Go Live and Stop are one tap each.
- The complication shows idle or live status.

The watch does not store or display the platform stream key.

## Siri and Shortcuts

After the app is installed, Shortcuts lists:

- Go Live
- Stop
- Switch Camera
- Start Screen Broadcast

You can add those actions to Siri, the Home Screen, or the Action Button. The older HTTP recipes in [integrations/apple-shortcuts.md](integrations/apple-shortcuts.md) still work without the native app.

## TestFlight

1. Join the Apple Developer Program on the account that will own the app. That membership is the owner's decision. This repository does not create or enroll an Apple account.
2. In Xcode, set a unique bundle identifier if `com.eveq.Eveq` is already taken, and update the watch, widget, and broadcast identifiers to match.
3. Create an App Store Connect record for the iOS app.
4. Archive the `Eveq` scheme with a distribution certificate and upload the build.
5. Add internal testers in TestFlight. Screen broadcast, camera encode, and Watch pairing need a physical iPhone or iPad and a paired Watch.

## App Store

App Store distribution requires an Apple Developer Program membership. Whether to enroll is the owner's decision. Do not sign up from automation, CI, or this repository.

Before submitting:

- Replace the placeholder app icons.
- Confirm camera, microphone, and local-network usage strings.
- Test field camera and screen broadcast on a device against the real ingest.
- Keep stream keys and control tokens out of screenshots, logs, and review notes.

## Limits

- OBS overlays and eveq-bridge still need a computer. Field mode does not replace them.
- Save Replay is an OBS/bridge action. The phone encoder does not create an OBS replay buffer.
- iOS requires a user confirmation for screen broadcast.
- Cellular uplinks vary. Start at 720p30 and let adaptive bitrate drop when the network cannot hold the target.
