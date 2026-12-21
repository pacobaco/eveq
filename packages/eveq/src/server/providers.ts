import type { LiveConfig, LivePlatform } from './config';
import { embedAllowedOrigins } from './embed-origins';
import { lookupCompletedLiveVideo, lookupYoutubeVideoId, type YoutubeFetch, type YoutubeVideoDetails } from './youtube';

export type StreamStatus = 'live' | 'offline' | 'unknown';

export type LiveEmbed = {
  src: string;
  watchUrl: string;
  platform: LivePlatform;
  kind: 'iframe' | 'hls';
  poster?: string;
};

export type EmbedOptions = {
  videoId?: string;
  parents?: string[];
};

export type StreamProvider = {
  id: LivePlatform;
  configured(config: LiveConfig): boolean;
  embed(config: LiveConfig, options?: EmbedOptions): LiveEmbed | null;
  replayEmbed(config: LiveConfig, vodUrl: string, videoId?: string, options?: EmbedOptions): LiveEmbed | null;
  liveStatus(config: LiveConfig, fetchImpl?: YoutubeFetch): Promise<StreamStatus>;
  lookupReplay(config: LiveConfig, fetchImpl?: YoutubeFetch): Promise<YoutubeVideoDetails | null>;
};

function youtubeWatch(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}

function youtubeChannelLive(channelId: string): string {
  return `https://www.youtube.com/channel/${encodeURIComponent(channelId)}/live`;
}

function uniqueParents(values: string[]): string[] {
  const seen = new Set<string>();
  const parents: string[] = [];
  for (const value of values) {
    const host = value.trim().toLowerCase().replace(/:\d+$/, '');
    if (!host || seen.has(host)) continue;
    seen.add(host);
    parents.push(host);
  }
  return parents;
}

/** Twitch requires parent= for every host that frames the player. */
export function twitchParents(config: LiveConfig, requestHost?: string, env: Record<string, string | undefined> = process.env as Record<string, string | undefined>): string[] {
  const fromAllowlist = embedAllowedOrigins(env).map((origin) => {
    try {
      return new URL(origin).hostname;
    } catch {
      return '';
    }
  });
  return uniqueParents([requestHost || '', config.siteHost, 'localhost', ...fromAllowlist]);
}

function twitchQuery(parents: string[]): string {
  return parents.map((parent) => `parent=${encodeURIComponent(parent)}`).join('&');
}

function owncastBase(url: string): string {
  return url.replace(/\/$/, '');
}

const youtubeProvider: StreamProvider = {
  id: 'youtube',
  configured: (config) => Boolean(config.youtubeChannelId || config.youtubeVideoId),
  embed(config, options) {
    const id = (options?.videoId || config.youtubeVideoId).trim();
    if (id) {
      return { platform: 'youtube', kind: 'iframe', src: `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0`, watchUrl: youtubeWatch(id) };
    }
    if (config.youtubeChannelId) {
      return {
        platform: 'youtube',
        kind: 'iframe',
        src: `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(config.youtubeChannelId)}`,
        watchUrl: youtubeChannelLive(config.youtubeChannelId),
      };
    }
    return null;
  },
  replayEmbed(config, vodUrl, videoId, options) {
    if (videoId) return youtubeProvider.embed(config, { ...options, videoId });
    const match = vodUrl.match(/(?:v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
    if (match) return youtubeProvider.embed(config, { ...options, videoId: match[1] });
    return youtubeProvider.embed(config, options);
  },
  async liveStatus(config, fetchImpl) {
    if (!config.youtubeApiKey || !config.youtubeChannelId) return 'unknown';
    const id = await lookupYoutubeVideoId({ ...config, platform: 'youtube' }, 'live', fetchImpl);
    return id ? 'live' : 'offline';
  },
  lookupReplay(config, fetchImpl) {
    return lookupCompletedLiveVideo({ ...config, platform: 'youtube' }, fetchImpl);
  },
};

const twitchProvider: StreamProvider = {
  id: 'twitch',
  configured: (config) => Boolean(config.twitchChannel),
  embed(config, options) {
    if (!config.twitchChannel) return null;
    const channel = encodeURIComponent(config.twitchChannel);
    const parents = twitchQuery(options?.parents?.length ? options.parents : twitchParents(config));
    return {
      platform: 'twitch',
      kind: 'iframe',
      src: `https://player.twitch.tv/?channel=${channel}&${parents}`,
      watchUrl: `https://www.twitch.tv/${channel}`,
    };
  },
  replayEmbed(config, vodUrl, _videoId, options) {
    const match = vodUrl.match(/twitch\.tv\/videos\/(\d+)/);
    if (!match) return twitchProvider.embed(config, options);
    const parents = twitchQuery(options?.parents?.length ? options.parents : twitchParents(config));
    return {
      platform: 'twitch',
      kind: 'iframe',
      src: `https://player.twitch.tv/?video=${match[1]}&${parents}`,
      watchUrl: vodUrl,
    };
  },
  async liveStatus() {
    return 'unknown';
  },
  async lookupReplay() {
    return null;
  },
};

const kickProvider: StreamProvider = {
  id: 'kick',
  configured: (config) => Boolean(config.kickChannel),
  embed(config) {
    if (!config.kickChannel) return null;
    const channel = encodeURIComponent(config.kickChannel);
    return {
      platform: 'kick',
      kind: 'iframe',
      src: `https://player.kick.com/${channel}`,
      watchUrl: `https://kick.com/${channel}`,
    };
  },
  replayEmbed(config, vodUrl) {
    if (vodUrl.includes('player.kick.com/')) {
      return { platform: 'kick', kind: 'iframe', src: vodUrl, watchUrl: vodUrl };
    }
    return kickProvider.embed(config);
  },
  async liveStatus() {
    return 'unknown';
  },
  async lookupReplay() {
    return null;
  },
};

const owncastProvider: StreamProvider = {
  id: 'owncast',
  configured: (config) => Boolean(config.owncastUrl),
  embed(config) {
    if (!config.owncastUrl) return null;
    const base = owncastBase(config.owncastUrl);
    return {
      platform: 'owncast',
      kind: 'iframe',
      src: `${base}/embed/video`,
      watchUrl: base,
    };
  },
  replayEmbed(config, vodUrl) {
    if (vodUrl.includes('/embed/')) return { platform: 'owncast', kind: 'iframe', src: vodUrl, watchUrl: vodUrl };
    return owncastProvider.embed(config);
  },
  async liveStatus(config, fetchImpl = fetch) {
    if (!config.owncastUrl) return 'unknown';
    try {
      const response = await fetchImpl(`${owncastBase(config.owncastUrl)}/api/status`);
      if (!response.ok) return 'unknown';
      const payload = (await response.json()) as { online?: boolean };
      if (payload.online === true) return 'live';
      if (payload.online === false) return 'offline';
      return 'unknown';
    } catch {
      return 'unknown';
    }
  },
  async lookupReplay() {
    return null;
  },
};

const hlsProvider: StreamProvider = {
  id: 'hls',
  configured: (config) => Boolean(config.hlsUrl),
  embed(config) {
    if (!config.hlsUrl) return null;
    return {
      platform: 'hls',
      kind: 'hls',
      src: config.hlsUrl,
      watchUrl: config.hlsUrl,
      poster: config.hlsPoster || undefined,
    };
  },
  replayEmbed(config, vodUrl) {
    if (vodUrl) {
      return { platform: 'hls', kind: vodUrl.includes('.m3u8') ? 'hls' : 'iframe', src: vodUrl, watchUrl: vodUrl, poster: config.hlsPoster || undefined };
    }
    return hlsProvider.embed(config);
  },
  async liveStatus(config, fetchImpl = fetch) {
    if (!config.hlsUrl) return 'unknown';
    try {
      const response = await fetchImpl(config.hlsUrl, { method: 'GET' });
      return response.ok ? 'live' : 'offline';
    } catch {
      return 'unknown';
    }
  },
  async lookupReplay() {
    return null;
  },
};

const PROVIDERS: Record<LivePlatform, StreamProvider> = {
  youtube: youtubeProvider,
  twitch: twitchProvider,
  kick: kickProvider,
  owncast: owncastProvider,
  hls: hlsProvider,
};

/** Resolve a stream provider. Unknown ids fall back to YouTube. */
/** Resolve a stream provider. Unknown ids fall back to YouTube. */
export function getStreamProvider(platform: LivePlatform | string): StreamProvider {
  return PROVIDERS[(platform as LivePlatform) in PROVIDERS ? (platform as LivePlatform) : 'youtube'];
}

export function streamConfigured(config: LiveConfig): boolean {
  return getStreamProvider(config.platform).configured(config);
}

export async function resolveLiveEmbed(
  config: LiveConfig,
  options: EmbedOptions & { fetchImpl?: YoutubeFetch } = {},
): Promise<LiveEmbed | null> {
  const primary = getStreamProvider(config.platform);
  const fallbackId = config.fallbackPlatform;
  if (fallbackId && fallbackId !== config.platform) {
    const status = await primary.liveStatus(config, options.fetchImpl);
    const fallback = getStreamProvider(fallbackId);
    if (status === 'offline' && fallback.configured({ ...config, platform: fallbackId })) {
      return fallback.embed({ ...config, platform: fallbackId }, options);
    }
  }
  return primary.embed(config, options);
}
