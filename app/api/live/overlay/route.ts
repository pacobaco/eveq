import { NextResponse } from 'next/server';
import { openLiveExtras } from '@/lib/live/extras-store';
import { isLiveSessionsEnabled, liveOverlaySecret, presentedSecret, secretMatches } from '@/lib/live/flags';
import { mergeOverlay, parseOverlayInput } from '@/lib/live/overlay';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const stored = await openLiveExtras().getOverlay();
  const overlay = mergeOverlay(stored, new URL(req.url).searchParams);
  return NextResponse.json({ success: true, overlay }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: Request) {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const expected = liveOverlaySecret();
  if (!expected) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const presented = presentedSecret(req.headers.get('authorization'), null, typeof body?.secret === 'string' ? body.secret : null);
  if (!secretMatches(presented, expected)) {
    return NextResponse.json({ success: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }
  const overlay = parseOverlayInput(body ?? {});
  await openLiveExtras().setOverlay(overlay);
  return NextResponse.json({ success: true, overlay });
}
