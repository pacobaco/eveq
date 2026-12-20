import { NextResponse } from 'next/server';
import {
  announceGoingLive,
  isLiveSessionsEnabled,
  liveBridgeSecret,
  openLiveExtras,
  parseOverlayInput,
  presentedSecret,
  secretMatches,
} from 'eveq/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EVENT_TYPES = new Set(['scene.switch', 'stream.start', 'stream.stop', 'replay.save', 'nowplaying.update', 'alert.goLive']);

/** Authenticated hardware-bridge events. Closed unless EVEQ_BRIDGE_SECRET is set. Never posts to social platforms. */
export async function POST(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const expected = liveBridgeSecret();
  if (!expected) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const presented = presentedSecret(req.headers.get('authorization'));
  if (!secretMatches(presented, expected)) {
    return NextResponse.json({ success: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const type = typeof body?.type === 'string' ? body.type : '';
  if (!EVENT_TYPES.has(type)) {
    return NextResponse.json({ success: false, error: 'Unknown event type.' }, { status: 400 });
  }
  const payload = body?.payload && typeof body.payload === 'object' ? (body.payload as Record<string, unknown>) : {};

  if (type === 'nowplaying.update' || type === 'scene.switch') {
    const current = (await openLiveExtras().getOverlay()) ?? parseOverlayInput({});
    const next = parseOverlayInput({
      title: typeof payload.title === 'string' ? payload.title : current.title,
      key: typeof payload.key === 'string' ? payload.key : current.key,
      bpm: typeof payload.bpm === 'string' || typeof payload.bpm === 'number' ? payload.bpm : current.bpm,
      amp: typeof payload.amp === 'string' ? payload.amp : current.amp,
      pedals: payload.pedals ?? current.pedals,
    });
    await openLiveExtras().setOverlay(next);
  }

  if (type === 'alert.goLive' || type === 'stream.start') {
    try {
      await announceGoingLive({});
    } catch {
      /* announcement stays best-effort; Discord webhook still respects its own env */
    }
  }

  return NextResponse.json({ success: true, type });
}
