# Screen-cast

Cut to a desktop or window the same way you cut to a camera. eveq does not capture the screen itself. OBS holds a **Screen** scene with a Display Capture or Window Capture source. The control panel, Shortcuts, MIDI footswitch, and bridge all switch to that scene.

## OBS scene

1. In OBS, add a scene. The default name is `Screen`. Any other name works if you set `EVEQ_SCENE_SCREEN`.
2. Add a source:
   - **Display Capture** (macOS: Screen Capture; Windows: Display Capture) to share a whole monitor.
   - **Window Capture** to share one app window.
3. Grant the OS screen-recording permission if OBS asks.
4. Keep a camera scene for `EVEQ_SCENE_CAMERA` (default `Main`).

The eveq Helper can create an empty Screen scene after it detects OBS. You still add the capture source in OBS.

## Control

- Home-screen panel: **Screen** on `/control`
- `POST /api/control/switch-scene` with `{ "target": "screen" }`
- `POST /api/control/switch-camera` with `{ "target": "screen" }` or `{ "scene": "Screen" }`
- MIDI example: note `63` in `config/midi-mapping.example.json` switches to `Screen`

Switching is repeatable. Go Live stays idempotent for the session.

## Setup wizard

`/setup` includes a Screen step so you can pick or confirm the scene name before you copy the env snippet.

## Env

| Name | Default |
|---|---|
| `EVEQ_SCENE_SCREEN` | `Screen` |
| `EVEQ_SCENE_CAMERA` | `Main` |

See [setups/windows-pc.md](../setups/windows-pc.md) and [setups/mac.md](../setups/mac.md).
