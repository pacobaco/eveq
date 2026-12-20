import { NextResponse } from 'next/server';
import {
  controlRateLimited,
  isLiveSessionsEnabled,
  liveBridgeSecret,
  livePairingCode,
  secretMatches,
} from 'eveq/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Helper pairing. Returns the bridge secret only to the local app after a matching code. Never logs the secret. */
export async function POST(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ ok: false, error: 'Not found.' }, { status: 404 });
  }
  const expectedCode = livePairingCode();
  const secret = liveBridgeSecret();
  if (!expectedCode || !secret) {
    return NextResponse.json({ ok: false, error: 'Not found.' }, { status: 404 });
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (controlRateLimited(`pair:${ip}`, Date.now(), 8, 60_000)) {
    return NextResponse.json({ ok: false, error: 'Too many requests.', code: 'rate_limited' }, { status: 429 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const presented = typeof body?.code === 'string' ? body.code.trim() : '';
  if (!secretMatches(presented, expectedCode)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    paired: true,
    bridgeSecret: secret,
  });
}
