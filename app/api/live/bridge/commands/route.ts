import { NextResponse } from 'next/server';
import {
  completeControl,
  isLiveSessionsEnabled,
  liveBridgeSecret,
  presentedSecret,
  secretMatches,
  takeQueuedControl,
} from 'eveq/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function authorize(req: Request) {
  if (!isLiveSessionsEnabled()) return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  const expected = liveBridgeSecret();
  if (!expected) return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  const presented = presentedSecret(req.headers.get('authorization'));
  if (!secretMatches(presented, expected)) {
    return NextResponse.json({ success: false, error: 'Unauthorized.', code: 'unauthorized' }, { status: 401 });
  }
  return null;
}

/** Outbound bridge poll. The PC opens this connection; no inbound port is required on the stream computer. */
export async function GET(req: Request) {
  const denied = authorize(req);
  if (denied) return denied;
  const waitMs = process.env.EVEQ_CONTROL_MEMORY === '1' ? 0 : 15_000;
  const deadline = Date.now() + waitMs;
  let command = takeQueuedControl();
  while (!command && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    command = takeQueuedControl();
  }
  return NextResponse.json({ success: true, command });
}

/** Bridge reports command result so Shortcuts can read state and scene. */
export async function POST(req: Request) {
  const denied = authorize(req);
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const commandId = typeof body?.commandId === 'string' ? body.commandId : '';
  if (!commandId) {
    return NextResponse.json({ success: false, error: 'commandId is required.' }, { status: 400 });
  }
  const snapshot = completeControl(commandId, {
    ok: body?.ok !== false,
    state: body?.state === 'live' || body?.state === 'starting' || body?.state === 'stopping' || body?.state === 'ended' ? body.state : 'idle',
    scene: typeof body?.scene === 'string' ? body.scene : '',
  });
  return NextResponse.json({ success: true, ...snapshot });
}
