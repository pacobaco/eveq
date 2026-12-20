import { readLiveConfig, type LiveConfig } from './config';
import { defaultStreamUrl, defaultVodUrl } from './embed';
import { ensureDailyThread, readSessionChat, type DiscordFetch } from './discord';
import { isLiveSessionsEnabled } from './flags';
import { sessionToArchive, type SessionWindow } from './schedule';
import { parseSetList, readSetlistFile } from './setlist';
import { openLiveStore } from './store';
import type { LiveSession, LiveStore } from './types';
import { getStreamProvider } from './providers';
import { lookupYoutubeVideoId, type YoutubeFetch } from './youtube';

export type ArchiveInput = {
  now?: Date;
  env?: Record<string, string | undefined>;
  store?: LiveStore;
  sessionId?: string;
  vodUrl?: string;
  videoId?: string;
  durationMinutes?: number | null;
  title?: string;
  setList?: unknown;
  fetchImpl?: DiscordFetch & YoutubeFetch;
};

export type ArchiveResult = {
  session: LiveSession | null;
  created: boolean;
  chatCount: number;
  skipped: boolean;
  reason?: string;
};

function windowForId(config: LiveConfig, sessionId: string, fallback: SessionWindow): SessionWindow {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sessionId)) return fallback;
  return { ...fallback, id: sessionId, date: sessionId };
}

function videoIdFromUrl(url: string): string {
  const match = url.match(/(?:v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
  return match?.[1] ?? '';
}

export async function archiveLiveSession(input: ArchiveInput = {}): Promise<ArchiveResult> {
  const env = input.env ?? process.env;
  if (!isLiveSessionsEnabled(env)) {
    throw new Error('Live sessions are disabled.');
  }
  const config = readLiveConfig(env);
  const now = input.now ?? new Date();
  const store = input.store ?? openLiveStore(env);
  const fetchImpl = input.fetchImpl ?? fetch;
  const fallback = sessionToArchive(config, now);
  const window = input.sessionId ? windowForId(config, input.sessionId, fallback) : fallback;

  const existing = await store.get(window.id);
  const inputVideoId = (input.videoId || '').trim() || videoIdFromUrl((input.vodUrl || '').trim());
  const inputVodUrl = (input.vodUrl || '').trim();

  let videoId = inputVideoId || existing?.videoId || '';
  let lookedUpTitle = '';
  let lookedUpDuration: number | null = null;

  if (!videoId) {
    const completed = await getStreamProvider(config.platform).lookupReplay(config, fetchImpl);
    if (completed?.videoId) {
      videoId = completed.videoId;
      lookedUpTitle = completed.title;
      lookedUpDuration = completed.durationMinutes;
    } else if (config.platform === 'youtube') {
      videoId = (await lookupYoutubeVideoId(config, 'live', fetchImpl)) || '';
    }
  }

  const vodUrl = inputVodUrl || defaultVodUrl(config, videoId) || existing?.vodUrl || '';
  const hasReplay = Boolean(videoId || (vodUrl && vodUrl !== defaultStreamUrl(config)) || existing?.videoId || existing?.vodUrl);

  if (!existing && !hasReplay) {
    return { session: null, created: false, chatCount: 0, skipped: true, reason: 'no-replay' };
  }

  const threadId = (await ensureDailyThread(config, window.id, fetchImpl)) || existing?.discordThreadId || '';
  const chatRead = await readSessionChat(config, window.id, fetchImpl);
  const chat = chatRead.messages.length ? chatRead.messages : existing?.chat ?? [];

  const streamUrl = defaultStreamUrl(config) || existing?.streamUrl || '';
  const resolvedVod = vodUrl || existing?.vodUrl || streamUrl;
  const duration =
    input.durationMinutes === undefined
      ? existing?.durationMinutes ?? lookedUpDuration
      : input.durationMinutes;

  const fileSetList = readSetlistFile(env)[window.id] ?? [];
  const setList = input.setList !== undefined ? parseSetList(input.setList) : existing?.setList?.length ? existing.setList : fileSetList;

  const session: LiveSession = {
    id: window.id,
    date: window.date,
    title: (input.title || '').trim() || lookedUpTitle || existing?.title || `${config.title} — ${window.date}`,
    streamUrl,
    vodUrl: resolvedVod,
    videoId: videoId || existing?.videoId || '',
    durationMinutes: duration,
    platform: config.platform,
    discordChannelId: config.discordChannelId || existing?.discordChannelId || '',
    discordThreadId: threadId || chatRead.threadId || existing?.discordThreadId || '',
    archivedAt: now.toISOString(),
    chat,
    setList,
  };

  await store.upsert(session);
  return { session, created: !existing, chatCount: session.chat.length, skipped: false };
}
