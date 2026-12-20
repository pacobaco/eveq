import { NextResponse } from 'next/server';
import { goingLiveCopy } from '@/lib/live/going-live';
import { readLiveConfig } from '@/lib/live/config';
import { isLiveSessionsEnabled, liveAdminSecret, presentedSecret, secretMatches } from '@/lib/live/flags';
import { todayWindow } from '@/lib/live/schedule';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COOKIE = 'jb_live_admin';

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
  const config = readLiveConfig();
  const copy = goingLiveCopy(config, todayWindow(config).id);
  const response = NextResponse.json({ success: true, copy });
  response.cookies.set(COOKIE, presented, {
    httpOnly: true,
    sameSite: 'lax',
    secure: new URL(req.url).protocol === 'https:',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  return response;
}

export async function GET(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const expected = liveAdminSecret();
  if (!expected) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const cookie = req.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  const presented = presentedSecret(req.headers.get('authorization'), cookie ? decodeURIComponent(cookie) : null);
  if (!secretMatches(presented, expected)) {
    return NextResponse.json({ success: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }
  const config = readLiveConfig();
  return NextResponse.json({ success: true, copy: goingLiveCopy(config, todayWindow(config).id) });
}
