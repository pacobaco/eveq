import { NextResponse } from 'next/server';
import { announceGoingLive, goingLiveCopy } from '@/lib/live/going-live';
import { readLiveConfig } from '@/lib/live/config';
import { isLiveSessionsEnabled, liveAdminSecret, presentedSecret, secretMatches } from '@/lib/live/flags';
import { isSessionLive, todayWindow } from '@/lib/live/schedule';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function handle(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const expected = liveAdminSecret();
  if (!expected) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }

  let bodySecret = '';
  if (req.method === 'POST') {
    const parsed = await req.json().catch(() => null);
    if (parsed && typeof parsed === 'object' && typeof (parsed as { secret?: unknown }).secret === 'string') {
      bodySecret = (parsed as { secret: string }).secret;
    }
  }
  const presented = presentedSecret(req.headers.get('authorization'), null, bodySecret);
  if (!secretMatches(presented, expected)) {
    return NextResponse.json({ success: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }

  const config = readLiveConfig();
  const now = new Date();
  if (req.method === 'GET' && !isSessionLive(config, now)) {
    const copy = goingLiveCopy(config, todayWindow(config, now).id);
    return NextResponse.json({ success: true, skipped: true, reason: 'not-live', copy });
  }

  try {
    const result = await announceGoingLive({ now });
    console.info('Going-live announcement.', {
      id: result.sessionId,
      alreadyAnnounced: result.alreadyAnnounced,
      webhookPosted: result.webhookPosted,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error('Going-live announcement failed.', err instanceof Error ? err.message : 'unknown error');
    return NextResponse.json({ success: false, error: 'Could not announce the session.', code: 'announce_failed' }, { status: 503 });
  }
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
