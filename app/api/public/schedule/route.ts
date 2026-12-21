import { NextResponse } from 'next/server';
import { isLiveSessionsEnabled, isSessionLive, nextSessionStart, readLiveConfig, todayWindow } from 'eveq/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Read-only daily schedule. CORS is applied in middleware from the embed allowlist. */
export async function GET() {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const config = readLiveConfig();
  const now = new Date();
  const window = todayWindow(config, now);
  return NextResponse.json({
    success: true,
    sessionTime: config.sessionTime,
    timeZone: config.timeZone,
    durationMinutes: config.durationMinutes,
    title: config.title,
    live: isSessionLive(config, now),
    today: { id: window.id, start: window.start.toISOString(), end: window.end.toISOString() },
    nextStart: nextSessionStart(config, now).toISOString(),
  });
}
