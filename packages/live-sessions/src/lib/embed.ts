import type { LiveConfig } from './config';
import { twitchParentHosts } from './embed-policy';

export type LiveEmbed = {
  src: string;
  watchUrl: string;
  platform: LiveConfig['platform'];
};

function youtubeWatch(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}

function youtubeChannelLive(channelId: string): string {
  return `https://www.youtube.com/channel/${encodeURIComponent(channelId)}/live`;
}

function twitchParents(config: LiveConfig): string {
  const hosts = twitchParentHosts(process.env as Record<string, string | undefined>, config.siteHost);
  const ordered = [config.siteHost, ...hosts.filter((host) => host !== config.siteHost)];
  return ordered.map((host) => `parent=${encodeURIComponent(host)}`).join('&');
}

export function liveEmbed(config: LiveConfig, videoId?: string): LiveEmbed | null {
  if (config.platform === 'twitch') {
    if (!config.twitchChannel) return null;
    const channel = encodeURIComponent(config.twitchChannel);
    return {
      platform: 'twitch',
      src: `https://player.twitch.tv/?channel=${channel}&${twitchParents(config)}`,
      watchUrl: `https://www.twitch.tv/${channel}`,
    };
  }

  const id = (videoId || config.youtubeVideoId).trim();
  if (id) {
    return {
      platform: 'youtube',
      src: `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0`,
      watchUrl: youtubeWatch(id),
    };
  }
  if (config.youtubeChannelId) {
    return {
      platform: 'youtube',
      src: `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(config.youtubeChannelId)}`,
      watchUrl: youtubeChannelLive(config.youtubeChannelId),
    };
  }
  return null;
}

export function replayEmbed(config: LiveConfig, vodUrl: string, videoId?: string): LiveEmbed | null {
  if (videoId && config.platform === 'youtube') return liveEmbed(config, videoId);
  if (vodUrl.includes('youtube.com/watch') || vodUrl.includes('youtu.be/')) {
    const match = vodUrl.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (match) return liveEmbed({ ...config, platform: 'youtube' }, match[1]);
  }
  if (vodUrl.includes('twitch.tv/videos/')) {
    const match = vodUrl.match(/twitch\.tv\/videos\/(\d+)/);
    if (match) {
      return {
        platform: 'twitch',
        src: `https://player.twitch.tv/?video=${match[1]}&${twitchParents(config)}`,
        watchUrl: vodUrl,
      };
    }
  }
  return liveEmbed(config, videoId);
}

export function defaultStreamUrl(config: LiveConfig): string {
  return liveEmbed(config)?.watchUrl ?? '';
}

export function defaultVodUrl(config: LiveConfig, videoId?: string): string {
  if (config.platform === 'youtube' && (videoId || config.youtubeVideoId)) {
    return youtubeWatch(videoId || config.youtubeVideoId);
  }
  return defaultStreamUrl(config);
}
