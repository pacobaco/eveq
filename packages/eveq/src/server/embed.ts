import type { LiveConfig } from './config';
import { getStreamProvider, twitchParents, type EmbedOptions, type LiveEmbed } from './providers';

export type { LiveEmbed };

/** Build the live player embed for the configured provider. */
export function liveEmbed(config: LiveConfig, videoId?: string, options?: EmbedOptions): LiveEmbed | null {
  const parents = options?.parents ?? (config.platform === 'twitch' ? twitchParents(config) : undefined);
  return getStreamProvider(config.platform).embed(config, { videoId, parents, ...options });
}

/** Build a replay embed from a stored VOD URL or video id. Unsupported platforms degrade to the live embed. */
export function replayEmbed(config: LiveConfig, vodUrl: string, videoId?: string, options?: EmbedOptions): LiveEmbed | null {
  if (vodUrl.includes('youtube.com/watch') || vodUrl.includes('youtu.be/') || vodUrl.includes('youtube.com/embed/')) {
    return getStreamProvider('youtube').replayEmbed({ ...config, platform: 'youtube' }, vodUrl, videoId, options);
  }
  if (vodUrl.includes('twitch.tv/videos/')) {
    const parents = options?.parents ?? twitchParents(config);
    return getStreamProvider('twitch').replayEmbed({ ...config, platform: 'twitch' }, vodUrl, videoId, { ...options, parents });
  }
  return getStreamProvider(config.platform).replayEmbed(config, vodUrl, videoId, options);
}

export function defaultStreamUrl(config: LiveConfig): string {
  return liveEmbed(config)?.watchUrl ?? '';
}

export function defaultVodUrl(config: LiveConfig, videoId?: string): string {
  if (config.platform === 'youtube' && (videoId || config.youtubeVideoId)) {
    const id = videoId || config.youtubeVideoId;
    return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
  }
  return defaultStreamUrl(config);
}
