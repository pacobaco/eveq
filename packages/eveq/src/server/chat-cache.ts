import type { ChatMessage } from './types';

export const LIVE_CHAT_CACHE_MS = 10_000;

type CacheEntry = {
  expiresAt: number;
  threadId: string;
  messages: ChatMessage[];
};

const cache = new Map<string, CacheEntry>();

export function readChatCache(sessionId: string, now = Date.now()): CacheEntry | null {
  const hit = cache.get(sessionId);
  if (!hit) return null;
  if (hit.expiresAt <= now) {
    cache.delete(sessionId);
    return null;
  }
  return hit;
}

export function writeChatCache(sessionId: string, threadId: string, messages: ChatMessage[], now = Date.now()): void {
  cache.set(sessionId, { expiresAt: now + LIVE_CHAT_CACHE_MS, threadId, messages });
}

export function clearChatCache(): void {
  cache.clear();
}
