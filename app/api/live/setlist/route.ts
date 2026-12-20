import { NextResponse } from 'next/server';
import { liveAdminSecret, presentedSecret, secretMatches, isLiveSessionsEnabled } from '@/lib/live/flags';
import { parseSetList } from '@/lib/live/setlist';
import { getLiveSession, openLiveStore } from '@/lib/live/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const expected = liveAdminSecret();
  if (!expected) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const presented = presentedSecret(req.headers.get('authorization'), null, typeof body?.secret === 'string' ? body.secret : null);
  if (!secretMatches(presented, expected)) {
    return NextResponse.json({ success: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }

  const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sessionId)) {
    return NextResponse.json({ success: false, error: 'sessionId must be YYYY-MM-DD.' }, { status: 400 });
  }

  const store = openLiveStore();
  const session = await getLiveSession(sessionId, store);
  if (!session) {
    return NextResponse.json({ success: false, error: 'No archived session for that date.', code: 'missing_session' }, { status: 404 });
  }

  const setList = parseSetList(body?.setList);
  await store.upsert({ ...session, setList });
  return NextResponse.json({ success: true, id: sessionId, setList });
}
