# packages/eveq

```ts
import { LivePlayer, LiveChat, LiveCountdown } from 'eveq/components';
import { readLiveConfig, isLiveSessionsEnabled } from 'eveq/server';
import { readBrand } from 'eveq/brand';
```

The Next.js app already transpiles this package.

## Components

| Export | Props |
|---|---|
| `LivePlayer` | `src`, `title`, optional `kind` (`iframe` \| `hls`), optional `poster` |
| `HlsPlayer` | `src`, `title`, optional `poster` |
| `LiveChat` | `sessionId`, `labels`, optional `initialMessages`, optional `live` |
| `LiveCountdown` | `targetIso`, `nowIso`, `labels` |
| `LiveAdminPanel` | none |
| `NowPlayingOverlay` | `initial` overlay view |
| `GearOverlay` | `initial` overlay view |
| `OverlayPoll` | `initial`, `children(overlay)` |
| `EmbedResize` | none; posts height to the parent |

## Server helpers

`readLiveConfig`, `streamConfigured`, `readBrand`, `isLiveSessionsEnabled`, `liveEmbed`, `replayEmbed`, `resolveLiveEmbed`, `getStreamProvider`, `twitchParents`, `archiveLiveSession`, `listLiveSessions`, `listLiveLessons`, `announceGoingLive`, `goingLiveCopy`, schedule helpers, store openers, Discord helpers, overlay merge/parse, embed allowlist helpers.

Types: `LiveConfig`, `LiveSession`, `LiveLesson`, `OverlayState`, `ChatMessage`, `EveqBrand`.

A host Next.js site can import these instead of iframing, if it also copies the API routes or reimplements them.
