import { publicSiteUrl, readLiveConfig, type LiveConfig } from './config';
import { liveEmbed } from './embed';
import { openLiveExtras, type LiveExtrasStore } from './extras-store';
import { isLiveSessionsEnabled } from './flags';
import { todayWindow } from './schedule';

export type GoingLiveCopy = {
  sessionId: string;
  discord: string;
  youtube: string;
  x: string;
  watchUrl: string;
};

export type GoingLiveResult = {
  sessionId: string;
  copy: GoingLiveCopy;
  alreadyAnnounced: boolean;
  webhookPosted: boolean;
  webhookSkipped: boolean;
};

type FetchLike = typeof fetch;

export function goingLiveCopy(config: LiveConfig, sessionId: string, env: Record<string, string | undefined> = process.env): GoingLiveCopy {
  const site = publicSiteUrl(env);
  const embed = liveEmbed(config);
  const watchUrl = embed?.watchUrl || `${site}/live`;
  const liveUrl = `${site}/live`;
  const title = config.title;
  const discord = `Going live now: ${title}. Watch at ${liveUrl}`;
  const youtube = `${title} is live.\n\nWatch on the site: ${liveUrl}\nStream: ${watchUrl}\n\nChat is on Discord.`;
  const x = `Live now: ${title}. Watch at ${liveUrl}`;
  return { sessionId, discord, youtube, x, watchUrl };
}

async function postDiscordWebhook(url: string, content: string, fetchImpl: FetchLike): Promise<boolean> {
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: content.slice(0, 1800) }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function announceGoingLive(input: {
  env?: Record<string, string | undefined>;
  now?: Date;
  extras?: LiveExtrasStore;
  fetchImpl?: FetchLike;
  forceWindow?: boolean;
} = {}): Promise<GoingLiveResult> {
  const env = input.env ?? process.env;
  if (!isLiveSessionsEnabled(env)) {
    throw new Error('Live sessions are disabled.');
  }
  const config = readLiveConfig(env);
  const now = input.now ?? new Date();
  const window = todayWindow(config, now);
  const extras = input.extras ?? openLiveExtras(env);
  const copy = goingLiveCopy(config, window.id, env);
  const existing = await extras.getGoingLive(window.id);

  if (existing) {
    return {
      sessionId: window.id,
      copy,
      alreadyAnnounced: true,
      webhookPosted: existing.webhookPosted,
      webhookSkipped: true,
    };
  }

  let webhookPosted = false;
  let webhookSkipped = true;
  if (config.discordWebhookUrl) {
    webhookSkipped = false;
    webhookPosted = await postDiscordWebhook(config.discordWebhookUrl, copy.discord, input.fetchImpl ?? fetch);
  }

  await extras.markGoingLive({
    sessionId: window.id,
    announcedAt: now.toISOString(),
    webhookPosted,
  });

  return {
    sessionId: window.id,
    copy,
    alreadyAnnounced: false,
    webhookPosted,
    webhookSkipped,
  };
}
