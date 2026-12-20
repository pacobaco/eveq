import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as controlPost } from '@/app/api/control/[action]/route';
import { POST as fieldStart } from '@/app/api/control/field-live/start/route';
import { POST as fieldStop } from '@/app/api/control/field-live/stop/route';
import { getFieldSession, listControlCommands, resetControlQueue, resetFieldSessions } from 'eveq/server';

const dir = mkdtempSync(path.join(tmpdir(), 'eveq-field-'));

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
  vi.stubEnv('EVEQ_CONTROL_TOKEN', 'control-secret');
  vi.stubEnv('EVEQ_CONTROL_MEMORY', '1');
  vi.stubEnv('LIVE_EXTRAS_PATH', path.join(dir, `extras-${Date.now()}.json`));
  vi.stubEnv('DISCORD_LIVE_WEBHOOK_URL', '');
  resetControlQueue({ EVEQ_CONTROL_MEMORY: '1' });
  resetFieldSessions({ EVEQ_CONTROL_MEMORY: '1' });
  vi.spyOn(console, 'info').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('field mode', () => {
  it('starts a mobile field session without queueing a bridge command', async () => {
    const response = await controlPost(
      new Request('http://localhost/api/control/go-live', {
        method: 'POST',
        headers: { authorization: 'Bearer control-secret', 'content-type': 'application/json' },
        body: JSON.stringify({ mode: 'field', location: 'Riverside park' }),
      }),
      { params: Promise.resolve({ action: 'go-live' }) },
    );
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { mode: string; source: string; location: string; state: string; sessionId: string };
    expect(payload).toMatchObject({ mode: 'field', source: 'mobile', location: 'Riverside park', state: 'live' });
    expect(listControlCommands({ EVEQ_CONTROL_MEMORY: '1' })).toEqual([]);
    expect(getFieldSession(payload.sessionId, { EVEQ_CONTROL_MEMORY: '1' })?.status).toBe('live');
  });

  it('starts and stops through the field-live routes and stays idempotent', async () => {
    const start = await fieldStart(
      new Request('http://localhost/api/control/field-live/start', {
        method: 'POST',
        headers: { authorization: 'Bearer control-secret', 'content-type': 'application/json' },
        body: JSON.stringify({ location: 'Studio porch' }),
      }),
    );
    expect(start.status).toBe(200);
    const started = (await start.json()) as { sessionId: string; idempotent: boolean };
    expect(started.idempotent).toBe(false);

    const again = await fieldStart(
      new Request('http://localhost/api/control/field-live/start', {
        method: 'POST',
        headers: { authorization: 'Bearer control-secret' },
      }),
    );
    expect(((await again.json()) as { idempotent: boolean }).idempotent).toBe(true);

    const stop = await fieldStop(
      new Request('http://localhost/api/control/field-live/stop', {
        method: 'POST',
        headers: { authorization: 'Bearer control-secret' },
      }),
    );
    expect(stop.status).toBe(200);
    expect(getFieldSession(started.sessionId, { EVEQ_CONTROL_MEMORY: '1' })?.status).toBe('ended');
  });

  it('rejects field routes without the control token', async () => {
    const response = await fieldStart(new Request('http://localhost/api/control/field-live/start', { method: 'POST' }));
    expect(response.status).toBe(401);
  });
});
