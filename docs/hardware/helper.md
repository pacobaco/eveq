# eveq Helper

Menu-bar app on macOS and tray app on Windows. It pairs with the hosted eveq app, detects OBS, can create an empty Screen scene, and starts the bridge.

## Pairing

1. Finish `/setup` and put `EVEQ_PAIRING_CODE` and `EVEQ_BRIDGE_SECRET` on the host.
2. Open the helper.
3. Enter the eveq URL and pairing code.
4. The helper stores the bridge secret locally and does not show it again.

Pairing stays closed while the pairing code or bridge secret is unset.

## Unsigned builds

The GitHub Actions workflow `release-helper` builds unsigned macOS and Windows artifacts. Install them only from a release you trust.

Code signing is optional and later:

- macOS: Apple Developer ID Application certificate, then notarization.
- Windows: an Authenticode certificate from a public CA.

This repository does not include certificates or signing secrets.

## OBS auto-detect

The helper tries `ws://127.0.0.1:4455`. If OBS is open with the websocket server enabled, it lists scenes and display/window capture sources.
