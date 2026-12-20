import { NextResponse } from 'next/server';
import { archiveLiveSession } from '@/lib/live/archive';
import { archiveAuthorized, isLiveSessionsEnabled, liveArchiveSecret } from '@/lib/live/flags';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function handle(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const expected = liveArchiveSecret();
  if (!expected) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  if (!archiveAuthorized(req.headers.get('authorization'), expected)) {
    return NextResponse.json({ success: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }

  const url = new URL(req.url);
  let body: Record<string, unknown> = {};
  if (req.method === 'POST') {
    const parsed = await req.json().catch(() => null);
    if (parsed && typeof parsed === 'object') body = parsed as Record<string, unknown>;
  }

  try {
    const result = await archiveLiveSession({
      sessionId: typeof body.sessionId === 'string' ? body.sessionId : url.searchParams.get('sessionId') ?? undefined,
      vodUrl: typeof body.vodUrl === 'string' ? body.vodUrl : undefined,
      videoId: typeof body.videoId === 'string' ? body.videoId : undefined,
      title: typeof body.title === 'string' ? body.title : undefined,
      durationMinutes: typeof body.durationMinutes === 'number' ? body.durationMinutes : undefined,
      setList: body.setList,
    });
    if (result.skipped || !result.session) {
      console.info('Live session archive skipped.', { reason: result.reason });
      return NextResponse.json({ success: true, skipped: true, reason: result.reason || 'no-replay' });
    }
    console.info('Live session archived.', { id: result.session.id, created: result.created, chatCount: result.chatCount });
    return NextResponse.json({
      success: true,
      id: result.session.id,
      created: result.created,
      chatCount: result.chatCount,
      vodUrl: result.session.vodUrl,
      setList: result.session.setList,
    });
  } catch (err) {
    console.error('Live session archive failed.', err instanceof Error ? err.message : 'unknown error');
    return NextResponse.json({ success: false, error: 'Could not archive the session.', code: 'archive_failed' }, { status: 503 });
  }
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
