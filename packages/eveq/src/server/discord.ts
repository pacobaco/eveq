import type { LiveConfig } from './config';
import type { ChatMessage } from './types';

const DISCORD_API = 'https://discord.com/api/v10';
const THREAD_NAME_PREFIX = 'live-';

export type DiscordFetch = typeof fetch;

type DiscordUser = { username?: string; global_name?: string | null; bot?: boolean };
type DiscordMessage = {
  id?: string;
  content?: string;
  timestamp?: string;
  author?: DiscordUser;
  type?: number;
};
type DiscordThread = { id?: string; name?: string; parent_id?: string };

function headers(token: string): HeadersInit {
  return {
    Authorization: `Bot ${token}`,
    'Content-Type': 'application/json',
  };
}

export function dailyThreadName(sessionId: string): string {
  return `${THREAD_NAME_PREFIX}${sessionId}`;
}

export function sanitizeChatMessage(raw: DiscordMessage): ChatMessage | null {
  const id = String(raw.id ?? '').trim();
  const content = String(raw.content ?? '').trim();
  if (!id || !content) return null;
  if (raw.author?.bot) return null;
  if (raw.type != null && raw.type !== 0 && raw.type !== 19) return null;
  const author = String(raw.author?.global_name || raw.author?.username || 'Listener').slice(0, 80);
  return {
    id,
    author,
    content: content.slice(0, 2000),
    createdAt: raw.timestamp && !Number.isNaN(Date.parse(raw.timestamp)) ? new Date(raw.timestamp).toISOString() : new Date().toISOString(),
  };
}

async function discordJson<T>(
  path: string,
  token: string,
  init: RequestInit,
  fetchImpl: DiscordFetch,
): Promise<T | null> {
  const response = await fetchImpl(`${DISCORD_API}${path}`, {
    ...init,
    headers: { ...headers(token), ...(init.headers ?? {}) },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Discord API ${response.status}${detail ? `: ${detail.slice(0, 180)}` : ''}`);
  }
  if (response.status === 204) return null;
  return (await response.json()) as T;
}

export async function fetchChannelMessages(
  channelId: string,
  token: string,
  fetchImpl: DiscordFetch = fetch,
  limit = 100,
): Promise<ChatMessage[]> {
  const collected: ChatMessage[] = [];
  let before: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const params = new URLSearchParams({ limit: String(Math.min(100, limit)) });
    if (before) params.set('before', before);
    const rows = await discordJson<DiscordMessage[]>(
      `/channels/${encodeURIComponent(channelId)}/messages?${params}`,
      token,
      { method: 'GET' },
      fetchImpl,
    );
    if (!rows?.length) break;
    for (const row of rows) {
      const message = sanitizeChatMessage(row);
      if (message) collected.push(message);
    }
    before = rows[rows.length - 1]?.id;
    if (rows.length < 100 || collected.length >= 500) break;
  }
  return collected.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}

async function listActiveThreads(guildId: string, token: string, fetchImpl: DiscordFetch): Promise<DiscordThread[]> {
  const payload = await discordJson<{ threads?: DiscordThread[] }>(
    `/guilds/${encodeURIComponent(guildId)}/threads/active`,
    token,
    { method: 'GET' },
    fetchImpl,
  );
  return payload?.threads ?? [];
}

export async function findDailyThread(
  config: LiveConfig,
  sessionId: string,
  fetchImpl: DiscordFetch = fetch,
): Promise<string> {
  if (!config.discordBotToken || !config.discordGuildId || !config.discordChannelId) return '';
  const name = dailyThreadName(sessionId);
  try {
    const threads = await listActiveThreads(config.discordGuildId, config.discordBotToken, fetchImpl);
    const match = threads.find((thread) => thread.parent_id === config.discordChannelId && thread.name === name);
    return match?.id ?? '';
  } catch {
    return '';
  }
}

export async function ensureDailyThread(
  config: LiveConfig,
  sessionId: string,
  fetchImpl: DiscordFetch = fetch,
): Promise<string> {
  const existing = await findDailyThread(config, sessionId, fetchImpl);
  if (existing) return existing;
  if (!config.discordBotToken || !config.discordChannelId) return '';
  try {
    const created = await discordJson<DiscordThread>(
      `/channels/${encodeURIComponent(config.discordChannelId)}/threads`,
      config.discordBotToken,
      {
        method: 'POST',
        body: JSON.stringify({
          name: dailyThreadName(sessionId),
          type: 11,
          auto_archive_duration: 1440,
        }),
      },
      fetchImpl,
    );
    return created?.id ?? '';
  } catch {
    return '';
  }
}

export async function readSessionChat(
  config: LiveConfig,
  sessionId: string,
  fetchImpl: DiscordFetch = fetch,
): Promise<{ threadId: string; messages: ChatMessage[] }> {
  if (!config.discordBotToken || !config.discordChannelId) return { threadId: '', messages: [] };
  const threadId = (await findDailyThread(config, sessionId, fetchImpl)) || '';
  const channelId = threadId || config.discordChannelId;
  try {
    const messages = await fetchChannelMessages(channelId, config.discordBotToken, fetchImpl);
    return { threadId, messages };
  } catch {
    return { threadId, messages: [] };
  }
}
