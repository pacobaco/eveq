import { NextResponse } from 'next/server';
import { discordChatConfigured, readLiveConfig } from '@/lib/live/config';
import { readChatCache, writeChatCache } from '@/lib/live/chat-cache';
import { ensureDailyThread, readSessionChat } from '@/lib/live/discord';
import { isLiveSessionsEnabled } from '@/lib/live/flags';
import { todayWindow } from '@/lib/live/schedule';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CACHE_HEADERS = { 'Cache-Control': 'private, max-age=8' };

export async function GET(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }

  const config = readLiveConfig();
  const url = new URL(req.url);
  const sessionId = url.searchParams.get('sessionId') || todayWindow(config).id;

  if (!discordChatConfigured(config)) {
    return NextResponse.json({ success: true, available: false, sessionId, threadId: '', messages: [] }, { headers: CACHE_HEADERS });
  }

  const cached = readChatCache(sessionId);
  if (cached) {
    return NextResponse.json(
      {
        success: true,
        available: true,
        sessionId,
        threadId: cached.threadId,
        messages: cached.messages.slice(-80),
      },
      { headers: CACHE_HEADERS },
    );
  }

  try {
    await ensureDailyThread(config, sessionId);
    const chat = await readSessionChat(config, sessionId);
    const messages = chat.messages.slice(-80);
    writeChatCache(sessionId, chat.threadId, messages);
    return NextResponse.json(
      {
        success: true,
        available: true,
        sessionId,
        threadId: chat.threadId,
        messages,
      },
      { headers: CACHE_HEADERS },
    );
  } catch (err) {
    console.error('Live chat read failed.', err instanceof Error ? err.message : 'unknown error');
    return NextResponse.json({ success: true, available: false, sessionId, threadId: '', messages: [] }, { headers: CACHE_HEADERS });
  }
}
