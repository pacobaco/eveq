import { NextResponse } from 'next/server';
import { getFieldSession, goLiveCountdownSeconds, liveSceneNames, readControlSnapshot, readLiveConfig, todayWindow } from 'eveq/server';
import { authorizeControl } from '@/lib/control-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Current control state for Shortcuts and the home-screen panel. */
export async function GET(req: Request) {
  const auth = authorizeControl(req, { bucket: 'status', limit: 60 });
  if (auth instanceof NextResponse) return auth;
  const scenes = liveSceneNames();
  const countdownSeconds = goLiveCountdownSeconds();
  const field = getFieldSession(todayWindow(readLiveConfig()).id);
  if (field?.status === 'live') {
    return NextResponse.json({
      ok: true,
      state: 'live',
      scene: '',
      mode: 'field',
      source: 'mobile',
      location: field.location,
      countdownSeconds,
      scenes,
    });
  }
  return NextResponse.json({ ...readControlSnapshot(), countdownSeconds, scenes });
}
