# Testing

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Tests cover the live flag, schedule, embeds, archive, extras, brand isolation, embed allowlist, public JSON 404s, stream providers, the bridge registry, MIDI mapping, auth, the control queue, control auth, idempotency, field mode, the powered-by badge flag, and launch-kit copy.

CI runs the same checks on Ubuntu, Windows, and macOS (`macos-latest`).

Lessons ship empty. Tests assert `listLiveLessons()` is `[]`.
