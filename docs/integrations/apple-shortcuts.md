# Apple Shortcuts: Go Live, Stop, Save Replay

This is a text recipe. eveq does not ship binary `.shortcut` files.

The native iOS app in `apps/ios` also exposes Go Live, Stop, Switch Camera, and Start Screen Broadcast as App Intents. See [ios-app.md](../ios-app.md). The HTTP recipes below still work without that app.

The Shortcut talks to the hosted eveq app. The stream PC runs eveq-bridge, which long-polls the app. The PC does not need an inbound port.

## Before you start

1. Host eveq and set `LIVE_SESSIONS_ENABLED=true`.
2. Set `EVEQ_CONTROL_TOKEN` on the host. Keep the value in a password manager.
3. Set `EVEQ_BRIDGE_SECRET` on the host and on the stream PC.
4. Start eveq-bridge on the PC with OBS WebSocket enabled.
5. Name OBS scenes to match `EVEQ_SCENE_STARTING_SOON` (default `Starting Soon`), `EVEQ_SCENE_MAIN` (default `Main`), and `EVEQ_SCENE_ENDING` (default `Ending`).

Example host used below: `https://live.example.com`. Replace it with your eveq origin.

## Build the Go Live shortcut

1. Open the Shortcuts app on iPhone.
2. Tap **+** and name it `Go Live`.
3. Add **Get Contents of URL**.
4. URL: `https://live.example.com/api/control/go-live`
5. Method: **POST**
6. Headers: `Authorization` = `Bearer YOUR_EVEQ_CONTROL_TOKEN`
7. Request Body: JSON `{}` or leave empty.
8. Add **Get Dictionary Value** for `state` from the URL result.
9. Add **Show Notification** with the state and scene, for example `Go Live: [state]`.
10. Optional: add **Get Contents of URL** again to `https://live.example.com/api/control/status` with the same Authorization header if you want a second confirmation.

The first successful Go Live for that session queues Starting Soon, StartStream, the going-live alert, then Main after `EVEQ_GO_LIVE_COUNTDOWN_SECONDS` or immediately when the countdown is `0`. A second tap the same session is idempotent and returns the existing command.

Going-live posts to Discord only when `DISCORD_LIVE_WEBHOOK_URL` is set. eveq never posts to YouTube or X.

## Stop and Save Replay

Duplicate the shortcut.

- Stop URL: `https://live.example.com/api/control/stop`
- Save Replay URL: `https://live.example.com/api/control/save-replay`
- Switch camera URL: `https://live.example.com/api/control/switch-camera`  
  Optional JSON body: `{ "scene": "Guitar close" }` or `{ "target": "camera" }`
- Screen URL: `https://live.example.com/api/control/switch-scene`  
  JSON body: `{ "target": "screen" }`

Stop calls StopStream and switches to the Ending scene when that scene exists.

## Apple Watch

1. Open the shortcut.
2. Tap the info button.
3. Turn on **Show on Apple Watch**.
4. On the Watch, open Shortcuts and run Go Live.

Watch notifications use the JSON `state` and `scene` fields.

## iPhone Home Screen

1. Open the shortcut info sheet.
2. Tap **Add to Home Screen**.

## Siri phrase

1. Open the shortcut info sheet.
2. Tap **Add to Siri** or record a phrase such as `Go Live`.

## Action Button

On iPhone models with an Action Button:

1. Open Settings → Action Button.
2. Choose Shortcut.
3. Pick Go Live, Stop, or Save Replay.

## LAN fallback

If the hosted app is unreachable but the phone is on the same LAN as the stream PC, point the same Shortcut at the bridge HTTP adapter instead:

- `http://STREAM_PC_LAN_IP:4488/control/go-live`
- Authorization: `Bearer YOUR_EVEQ_BRIDGE_LOCAL_SECRET`

Bind the HTTP adapter to the LAN address only on a trusted network. The default remains `127.0.0.1`.

## Go Live (Field)

Field mode does not need the bridge or OBS. The phone encoder still starts the platform stream with the stream key.

1. Create a shortcut named `Go Live (Field)`.
2. Add **Get Contents of URL**.
3. URL: `https://live.example.com/api/control/go-live`  
   or `https://live.example.com/api/control/field-live/start`
4. Method: **POST**
5. Header: `Authorization` = `Bearer YOUR_EVEQ_CONTROL_TOKEN`
6. JSON body: `{ "mode": "field", "location": "Optional place name" }`  
   The `/field-live/start` route does not need `"mode": "field"`.
7. Show a notification from `state` and `location`.

This marks the session live with `source: "mobile"`, runs the going-live alert, and leaves copy on `/live/admin`. Discord posts only if the webhook URL is set.

## End Field Session

1. Create a shortcut named `End Field Session`.
2. POST `https://live.example.com/api/control/field-live/stop` with the same Authorization header.
3. Show the returned `state`.

Stop marks the field session ended so the archive job can look up the replay. It does not stop the phone encoder; end the stream in Larix or PRISM as well.

## Status JSON

```json
{ "ok": true, "state": "starting", "scene": "Starting Soon", "idempotent": false }
```

`state` is one of `idle`, `starting`, `live`, `stopping`, `ended`.
