import { NextResponse } from 'next/server';
import { isLiveSessionsEnabled, listLiveSessions } from 'eveq/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Read-only archive list without chat transcripts. CORS is applied in middleware. */
export async function GET() {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const sessions = await listLiveSessions().catch(() => []);
  return NextResponse.json({
    success: true,
    sessions: sessions.map((session) => ({
      id: session.id,
      date: session.date,
      title: session.title,
      durationMinutes: session.durationMinutes,
      vodUrl: session.vodUrl,
      platform: session.platform,
      chatCount: session.chat.length,
    })),
  });
}
