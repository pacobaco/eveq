import { NextResponse } from 'next/server';
import { isLiveSessionsEnabled, liveControlToken, presentedSecret, secretMatches } from 'eveq/server';
import { authorizeControl, clearControlCookieHeader, controlCookieHeader } from '@/lib/control-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Exchange the control token for an httpOnly cookie. The token is never echoed back. */
export async function POST(req: Request) {
  if (!isLiveSessionsEnabled() || !liveControlToken()) {
    return NextResponse.json({ ok: false, error: 'Not found.' }, { status: 404 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const presented = presentedSecret(req.headers.get('authorization'), null, typeof body?.token === 'string' ? body.token : '');
  if (!secretMatches(presented, liveControlToken())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.headers.set('Set-Cookie', controlCookieHeader(presented));
  return res;
}

export async function GET(req: Request) {
  const auth = authorizeControl(req, { bucket: 'status', limit: 60 });
  if (auth instanceof NextResponse) return auth;
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.headers.set('Set-Cookie', clearControlCookieHeader());
  return res;
}
