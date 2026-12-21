import { NextResponse } from 'next/server';
import {
  controlRateLimited,
  isLiveSessionsEnabled,
  liveControlToken,
  presentedSecret,
  secretMatches,
} from 'eveq/server';

export const CONTROL_COOKIE = 'eveq_control';

function cookieValue(header: string | null, name: string): string {
  if (!header) return '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('=')).trim();
  }
  return '';
}

export function presentedControlSecret(req: Request): string {
  return presentedSecret(req.headers.get('authorization'), cookieValue(req.headers.get('cookie'), CONTROL_COOKIE));
}

/** Shared control-token gate for Shortcuts, the PWA, and cookie sessions. */
export function authorizeControl(
  req: Request,
  options: { bucket?: string; limit?: number } = {},
): NextResponse | { token: string } {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ ok: false, error: 'Not found.' }, { status: 404 });
  }
  const expected = liveControlToken();
  if (!expected) {
    return NextResponse.json({ ok: false, error: 'Not found.' }, { status: 404 });
  }
  const presented = presentedControlSecret(req);
  if (!secretMatches(presented, expected)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }
  const bucket = `${presented}:${options.bucket || 'action'}`;
  if (controlRateLimited(bucket, Date.now(), options.limit ?? 10)) {
    return NextResponse.json({ ok: false, error: 'Too many requests.', code: 'rate_limited' }, { status: 429 });
  }
  return { token: presented };
}

export function controlCookieHeader(token: string, maxAge = 60 * 60 * 24 * 30): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${CONTROL_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function clearControlCookieHeader(): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${CONTROL_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
