# eveq-bridge

Local Node agent for the streamer’s PC. Windows first; also macOS (Apple Silicon and Intel) and Linux.

```mermaid
flowchart TB
  MIDI --> Bridge
  HTTP[Stream Deck / shortcuts] --> Bridge
  OBS --> Bridge
  Bridge --> OBS
  Bridge --> Hue
  Bridge -->|EVEQ_BRIDGE_SECRET| Eveq[eveq /api/live/bridge]
```

Adapters implement `id`, `configSchema`, `start`, `stop`, and optional `handleAction`. They emit `scene.switch`, `stream.start`, `stream.stop`, `replay.save`, `nowplaying.update`, `alert.goLive`.

- [obs.md](obs.md)
- [helper.md](helper.md)
- [midi.md](midi.md)
- [http.md](http.md)
- [camera.md](camera.md)
- [lights.md](lights.md)
- [writing-an-adapter.md](writing-an-adapter.md)

Copy `eveq-bridge.config.example.json` to `eveq-bridge.config.json` (gitignored). Bind stays `127.0.0.1` by default.

The bridge never posts to social platforms and never logs secrets.
