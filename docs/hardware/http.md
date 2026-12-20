# HTTP adapter

Local authenticated `POST /action` for Stream Deck Website/API buttons or phone shortcuts.

Default bind: `127.0.0.1:4488`. Requires `EVEQ_BRIDGE_LOCAL_SECRET`. Missing secret keeps the route closed.

```bash
curl -X POST http://127.0.0.1:4488/action \
  -H "Authorization: Bearer $EVEQ_BRIDGE_LOCAL_SECRET" \
  -H "content-type: application/json" \
  -d '{"type":"scene.switch","payload":{"scene":"Guitar close"}}'
```
