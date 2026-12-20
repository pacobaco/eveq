# HTTP API

Unless noted, live routes 404 when `LIVE_SESSIONS_ENABLED` is off.

## GET /api/live/chat

Auth: none. Query: `sessionId`. Returns recent Discord messages or `available: false`.

```bash
curl "http://localhost:3000/api/live/chat?sessionId=2026-12-20"
```

## GET/POST /api/live/archive

Auth: Bearer archive or cron secret. Missing secret → 404. Wrong secret → 401.

```bash
curl -X POST http://localhost:3000/api/live/archive \
  -H "Authorization: Bearer $LIVE_ARCHIVE_SECRET" \
  -H "content-type: application/json" \
  -d '{"sessionId":"2026-12-20","videoId":"abcdefghijk"}'
```

## POST /api/live/setlist

Auth: admin secret. Body: `sessionId`, `setList`.

## GET/POST /api/live/going-live

Auth: admin secret. GET skips when the window is not live.

## GET/POST /api/live/overlay

GET is public while live is on. POST needs the overlay secret.

## POST/GET /api/live/admin

Auth: admin secret. Sets an httpOnly cookie on POST.

## POST /api/control/{go-live\|stop\|save-replay\|switch-camera\|switch-scene}

Auth: Bearer `EVEQ_CONTROL_TOKEN` or the `/control` httpOnly cookie. Rate-limited. Go Live, Stop, and Save Replay are idempotent per session and action. Camera and Screen switches can be repeated.

`switch-camera` and `switch-scene` accept `{ "target": "camera" | "screen" }` or `{ "scene": "Screen" }`. `target: "screen"` uses `EVEQ_SCENE_SCREEN`.

```bash
curl -X POST http://localhost:3000/api/control/go-live \
  -H "Authorization: Bearer $EVEQ_CONTROL_TOKEN"
```

`POST /api/control/go-live` with `{ "mode": "field", "location": "optional" }` starts a mobile field session and does not queue a bridge command.

## POST /api/control/field-live/start

Same auth. Starts field mode.

## POST /api/control/field-live/stop

Same auth. Marks the field session ended.

## GET /api/control/status

Auth: Bearer `EVEQ_CONTROL_TOKEN` or the control cookie. Returns `{ ok, state, scene, countdownSeconds, scenes }`.

## POST /api/control/session

Body: `{ "token": "…" }`. Sets an httpOnly cookie when the token matches. The token is not returned.

## GET /api/setup/status

Public flags for the setup wizard. Never returns secret values.

## POST /api/live/bridge/pair

Body: `{ "code": "…" }`. Closed unless `EVEQ_PAIRING_CODE` and `EVEQ_BRIDGE_SECRET` are set. Returns the bridge secret only to the helper after a matching code.

## GET/POST /api/live/bridge/commands

Auth: Bearer `EVEQ_BRIDGE_SECRET`. Bridge long-polls for queued commands and posts the result.

## POST /api/live/bridge

Auth: Bearer `EVEQ_BRIDGE_SECRET`. Body: `{ type, source, at, payload }`.

## GET /api/public/status

Read-only. CORS allowlist.

## GET /api/public/schedule

Read-only. CORS allowlist.

## GET /api/public/archive

Read-only list without transcripts. CORS allowlist.

Errors use `{ success: false, error }` with 400, 401, 404, or 503.
