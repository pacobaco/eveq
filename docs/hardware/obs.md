# OBS adapter

Uses obs-websocket v5 via `obs-websocket-js`. OBS 28+ includes the server. Open **Tools → WebSocket Server Settings**.

Actions: switch scene, start/stop stream, save replay buffer.

Events: scene change, stream start/stop, replay saved.

Password: `OBS_WEBSOCKET_PASSWORD`.

Screen-cast: add a `Screen` scene with Display Capture or Window Capture. Set `EVEQ_SCENE_SCREEN` if the scene has another name. The adapter can list scenes and create an empty Screen scene. See [features/screen-cast.md](../features/screen-cast.md).
