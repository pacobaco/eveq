import { NextResponse } from 'next/server';
import { getFieldSession, readControlSnapshot, readLiveConfig, todayWindow } from 'eveq/server';
import { authorizeControl } from '@/lib/control-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Current control state for Shortcuts notifications. */
export async function GET(req: Request) {
  const auth = authorizeControl(req);
  if (auth instanceof NextResponse) return auth;
  const field = getFieldSession(todayWindow(readLiveConfig()).id);
  if (field?.status === 'live') {
    return NextResponse.json({ ok: true, state: 'live', scene: '', mode: 'field', source: 'mobile', location: field.location });
  }
  return NextResponse.json(readControlSnapshot());
}
