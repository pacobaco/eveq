import { NextResponse } from 'next/server';
import { announceGoingLive, readLiveConfig, startFieldSession, stopFieldSession, todayWindow } from 'eveq/server';

export async function handleFieldStart(location = '') {
  const sessionId = todayWindow(readLiveConfig()).id;
  const started = startFieldSession(sessionId, location);
  let alert: { alreadyAnnounced?: boolean; webhookPosted?: boolean; webhookSkipped?: boolean } = {};
  if (!started.idempotent) {
    try {
      const result = await announceGoingLive({});
      alert = {
        alreadyAnnounced: result.alreadyAnnounced,
        webhookPosted: result.webhookPosted,
        webhookSkipped: result.webhookSkipped,
      };
    } catch {
      alert = { webhookSkipped: true };
    }
  }
  return NextResponse.json({
    ok: true,
    mode: 'field',
    state: 'live',
    scene: '',
    source: 'mobile',
    location: started.session.location,
    sessionId,
    idempotent: started.idempotent,
    ...alert,
  });
}

export async function handleFieldStop() {
  const sessionId = todayWindow(readLiveConfig()).id;
  const stopped = stopFieldSession(sessionId);
  if (!stopped.session) {
    return NextResponse.json({ ok: false, error: 'No field session is live.', state: 'idle', scene: '' }, { status: 404 });
  }
  return NextResponse.json({
    ok: true,
    mode: 'field',
    state: 'ended',
    scene: '',
    source: 'mobile',
    location: stopped.session.location,
    sessionId,
    idempotent: stopped.idempotent,
  });
}
