export type LivePlatform = 'youtube' | 'twitch';

export type LiveConfig = {
  platform: LivePlatform;
  youtubeChannelId: string;
  youtubeVideoId: string;
  twitchChannel: string;
  sessionTime: string;
  timeZone: string;
  durationMinutes: number;
  title: string;
  discordInviteUrl: string;
  discordGuildId: string;
  discordChannelId: string;
  discordBotToken: string;
  youtubeApiKey: string;
  siteHost: string;
  tipUrl: string;
  discordWebhookUrl: string;
};

type Env = Record<string, string | undefined>;

const TIME_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/;
const DEFAULT_TIME = '20:00';
const DEFAULT_TZ = 'America/New_York';
const DEFAULT_DURATION = 90;

function trim(env: Env, key: string): string {
  return String(env[key] ?? '').trim();
}

function parsePlatform(raw: string): LivePlatform {
  return raw.toLowerCase() === 'twitch' ? 'twitch' : 'youtube';
}

function parseTime(raw: string): string {
  return TIME_RE.test(raw) ? raw.padStart(5, '0') : DEFAULT_TIME;
}

function parseDuration(raw: string): number {
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 15 || value > 12 * 60) return DEFAULT_DURATION;
  return Math.round(value);
}

function parseTimeZone(raw: string): string {
  const zone = raw || DEFAULT_TZ;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone }).format(new Date());
    return zone;
  } catch {
    return DEFAULT_TZ;
  }
}

function brandOrigin(env: Env): string {
  return trim(env, 'LIVE_BRAND_URL') || trim(env, 'NEXT_PUBLIC_SITE_URL') || 'https://www.johnnybabylon.com';
}

function siteHost(env: Env): string {
  const raw = brandOrigin(env);
  try {
    const host = new URL(raw).hostname;
    if (host.endsWith('vercel.app')) return 'www.johnnybabylon.com';
    return host;
  } catch {
    return 'www.johnnybabylon.com';
  }
}

function httpsUrl(raw: string): string {
  if (!raw) return '';
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

/** Stream target and daily schedule. Missing IDs stay empty; callers degrade instead of throwing. */
export function readLiveConfig(env: Env = process.env as Env): LiveConfig {
  return {
    platform: parsePlatform(trim(env, 'LIVE_STREAM_PLATFORM')),
    youtubeChannelId: trim(env, 'LIVE_YOUTUBE_CHANNEL_ID'),
    youtubeVideoId: trim(env, 'LIVE_YOUTUBE_VIDEO_ID'),
    twitchChannel: trim(env, 'LIVE_TWITCH_CHANNEL'),
    sessionTime: parseTime(trim(env, 'LIVE_SESSION_TIME') || DEFAULT_TIME),
    timeZone: parseTimeZone(trim(env, 'LIVE_SESSION_TIMEZONE') || DEFAULT_TZ),
    durationMinutes: parseDuration(trim(env, 'LIVE_SESSION_DURATION_MINUTES')),
    title: trim(env, 'LIVE_SESSION_TITLE') || 'Daily live guitar session',
    discordInviteUrl: trim(env, 'DISCORD_INVITE_URL'),
    discordGuildId: trim(env, 'DISCORD_GUILD_ID'),
    discordChannelId: trim(env, 'DISCORD_LIVE_CHANNEL_ID'),
    discordBotToken: trim(env, 'DISCORD_BOT_TOKEN'),
    youtubeApiKey: trim(env, 'YOUTUBE_API_KEY'),
    siteHost: siteHost(env),
    tipUrl: httpsUrl(trim(env, 'LIVE_TIP_URL')),
    discordWebhookUrl: httpsUrl(trim(env, 'DISCORD_LIVE_WEBHOOK_URL')),
  };
}

export function streamConfigured(config: LiveConfig): boolean {
  if (config.platform === 'twitch') return Boolean(config.twitchChannel);
  return Boolean(config.youtubeChannelId || config.youtubeVideoId);
}

export function discordChatConfigured(config: LiveConfig): boolean {
  return Boolean(config.discordBotToken && config.discordGuildId && config.discordChannelId);
}

export function publicSiteUrl(env: Record<string, string | undefined> = process.env as Record<string, string | undefined>): string {
  const raw = brandOrigin(env);
  try {
    const url = new URL(raw);
    if (url.hostname.endsWith('vercel.app')) return 'https://www.johnnybabylon.com';
    return url.origin;
  } catch {
    return 'https://www.johnnybabylon.com';
  }
}

export function discordJoinUrl(config: LiveConfig, threadId?: string): string {
  if (config.discordGuildId && threadId) {
    return `https://discord.com/channels/${config.discordGuildId}/${threadId}`;
  }
  if (config.discordGuildId && config.discordChannelId) {
    return `https://discord.com/channels/${config.discordGuildId}/${config.discordChannelId}`;
  }
  return config.discordInviteUrl;
}
