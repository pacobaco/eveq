import { NextResponse } from 'next/server';
import {
  controlRateLimited,
  isLiveSessionsEnabled,
  liveControlToken,
  presentedSecret,
  secretMatches,
} from 'eveq/server';

/** Shared control-token gate for Shortcuts endpoints. */
export function authorizeControl(req: Request): NextResponse | { token: string } {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ ok: false, error: 'Not found.' }, { status: 404 });
  }
  const expected = liveControlToken();
  if (!expected) {
    return NextResponse.json({ ok: false, error: 'Not found.' }, { status: 404 });
  }
  const presented = presentedSecret(req.headers.get('authorization'));
  if (!secretMatches(presented, expected)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }
  if (controlRateLimited(presented)) {
    return NextResponse.json({ ok: false, error: 'Too many requests.', code: 'rate_limited' }, { status: 429 });
  }
  return { token: presented };
}
