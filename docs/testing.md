# Testing

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Tests cover the live flag, schedule, embeds, archive, extras, brand isolation, embed allowlist, public JSON 404s, stream providers, the bridge registry, MIDI mapping, auth, the control queue, control auth, idempotency, field mode, the powered-by badge flag, launch-kit copy, the setup wizard helpers, pairing, Screen scene switching, and the PWA manifest.

CI runs the same checks on Ubuntu, Windows, and macOS (`macos-latest`). The helper release workflow builds unsigned macOS and Windows artifacts.

The iOS workflow generates the Xcode project with XcodeGen and builds the iOS and watchOS apps for the simulator on `macos-latest` only.

Lessons ship empty. Tests assert `listLiveLessons()` is `[]`.
