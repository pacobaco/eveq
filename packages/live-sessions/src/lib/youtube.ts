import type { LiveConfig } from './config';

export type YoutubeFetch = typeof fetch;

type SearchItem = { id?: { videoId?: string } };
type VideoItem = {
  id?: string;
  snippet?: { title?: string };
  contentDetails?: { duration?: string };
};

export type YoutubeVideoDetails = {
  videoId: string;
  title: string;
  durationMinutes: number | null;
};

/** Optional live/VOD lookup. Missing key or a failed request returns an empty id. */
export async function lookupYoutubeVideoId(
  config: LiveConfig,
  eventType: 'live' | 'completed',
  fetchImpl: YoutubeFetch = fetch,
): Promise<string> {
  if (config.platform !== 'youtube' || !config.youtubeApiKey || !config.youtubeChannelId) return '';
  const params = new URLSearchParams({
    part: 'id',
    channelId: config.youtubeChannelId,
    eventType,
    type: 'video',
    maxResults: '1',
    key: config.youtubeApiKey,
  });
  if (eventType === 'completed') params.set('order', 'date');
  try {
    const response = await fetchImpl(`https://www.googleapis.com/youtube/v3/search?${params}`);
    if (!response.ok) return '';
    const payload = (await response.json()) as { items?: SearchItem[] };
    return payload.items?.[0]?.id?.videoId?.trim() ?? '';
  } catch {
    return '';
  }
}

function parseIsoDurationMinutes(raw: string | undefined): number | null {
  if (!raw) return null;
  const match = raw.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return null;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  const total = hours * 60 + minutes + (seconds >= 30 ? 1 : 0);
  return total > 0 ? total : null;
}

/** Latest completed live video on the channel, with title and duration when the API returns them. */
export async function lookupCompletedLiveVideo(
  config: LiveConfig,
  fetchImpl: YoutubeFetch = fetch,
): Promise<YoutubeVideoDetails | null> {
  const videoId = await lookupYoutubeVideoId(config, 'completed', fetchImpl);
  if (!videoId) return null;
  const params = new URLSearchParams({
    part: 'snippet,contentDetails',
    id: videoId,
    key: config.youtubeApiKey,
  });
  try {
    const response = await fetchImpl(`https://www.googleapis.com/youtube/v3/videos?${params}`);
    if (!response.ok) return { videoId, title: '', durationMinutes: null };
    const payload = (await response.json()) as { items?: VideoItem[] };
    const item = payload.items?.[0];
    return {
      videoId,
      title: String(item?.snippet?.title ?? '').trim(),
      durationMinutes: parseIsoDurationMinutes(item?.contentDetails?.duration),
    };
  } catch {
    return { videoId, title: '', durationMinutes: null };
  }
}
