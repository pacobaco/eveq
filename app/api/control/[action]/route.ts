import { NextResponse } from 'next/server';
import { authorizeControl } from '@/lib/control-auth';
import { handleFieldStart } from '@/lib/field-control';
import { enqueueControl, isControlAction, readLiveConfig, todayWindow } from 'eveq/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Params = { action: string };

/** Queue a remote control command for eveq-bridge. Closed unless EVEQ_CONTROL_TOKEN is set. */
export async function POST(req: Request, { params }: { params: Promise<Params> }) {
  const auth = authorizeControl(req);
  if (auth instanceof NextResponse) return auth;

  const { action } = await params;
  if (!isControlAction(action)) {
    return NextResponse.json({ ok: false, error: 'Unknown action.' }, { status: 404 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (action === 'go-live' && body?.mode === 'field') {
    return handleFieldStart(typeof body.location === 'string' ? body.location : '');
  }
  const scene = typeof body?.scene === 'string' ? body.scene.trim() : undefined;
  const sessionId = todayWindow(readLiveConfig()).id;
  const queued = enqueueControl(action, sessionId, scene);
  return NextResponse.json({
    ok: true,
    state: queued.snapshot.state,
    scene: queued.snapshot.scene,
    commandId: queued.command.id,
    action,
    idempotent: queued.idempotent,
  });
}
