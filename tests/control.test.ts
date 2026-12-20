import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as controlPost } from '@/app/api/control/[action]/route';
import { GET as controlStatus } from '@/app/api/control/status/route';
import { GET as bridgePoll, POST as bridgeComplete } from '@/app/api/live/bridge/commands/route';
import { enqueueControl, listControlCommands, resetControlQueue, takeQueuedControl } from 'eveq/server';
import { executeControlCommand } from '../packages/eveq-bridge/src/control';
import { clearAdapters, registerAdapter } from '../packages/eveq-bridge/src/registry';
import type { BridgeAdapter } from '../packages/eveq-bridge/src/types';

const dir = mkdtempSync(path.join(tmpdir(), 'eveq-control-'));

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv('LIVE_SESSIONS_ENABLED', '');
  vi.stubEnv('EVEQ_CONTROL_TOKEN', '');
  vi.stubEnv('EVEQ_BRIDGE_SECRET', '');
  vi.stubEnv('EVEQ_CONTROL_MEMORY', '1');
  vi.stubEnv('EVEQ_CONTROL_PATH', path.join(dir, 'control.json'));
  resetControlQueue({ EVEQ_CONTROL_MEMORY: '1' });
  clearAdapters();
});

afterEach(() => {
  vi.unstubAllEnvs();
  clearAdapters();
});

function post(action: string, token?: string) {
  return controlPost(
    new Request(`http://localhost/api/control/${action}`, {
      method: 'POST',
      headers: token ? { authorization: `Bearer ${token}` } : {},
    }),
    { params: Promise.resolve({ action }) },
  );
}

describe('control auth', () => {
  it('stays closed without the flag or token', async () => {
    expect((await post('go-live', 'token')).status).toBe(404);
    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    expect((await post('go-live', 'token')).status).toBe(404);
  });

  it('rejects a wrong bearer token', async () => {
    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    vi.stubEnv('EVEQ_CONTROL_TOKEN', 'control-secret');
    expect((await post('go-live', 'wrong')).status).toBe(401);
    expect((await controlStatus(new Request('http://localhost/api/control/status'))).status).toBe(401);
  });
});

describe('control queue and idempotency', () => {
  it('queues a command and returns the same command for the same session action', async () => {
    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    vi.stubEnv('EVEQ_CONTROL_TOKEN', 'control-secret');
    const first = await post('go-live', 'control-secret');
    expect(first.status).toBe(200);
    const firstBody = (await first.json()) as { commandId: string; idempotent: boolean; state: string };
    expect(firstBody.idempotent).toBe(false);
    expect(firstBody.state).toBe('starting');

    const second = await post('go-live', 'control-secret');
    const secondBody = (await second.json()) as { commandId: string; idempotent: boolean };
    expect(secondBody.idempotent).toBe(true);
    expect(secondBody.commandId).toBe(firstBody.commandId);
    expect(listControlCommands({ EVEQ_CONTROL_MEMORY: '1' })).toHaveLength(1);
  });

  it('lets the bridge take a queued command and report status', async () => {
    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    vi.stubEnv('EVEQ_BRIDGE_SECRET', 'bridge-secret');
    enqueueControl('save-replay', '2026-12-20', undefined, { EVEQ_CONTROL_MEMORY: '1' });
    const taken = takeQueuedControl({ EVEQ_CONTROL_MEMORY: '1' });
    expect(taken?.action).toBe('save-replay');

    const unauthorized = await bridgePoll(new Request('http://localhost/api/live/bridge/commands'));
    expect(unauthorized.status).toBe(401);

    const done = await bridgeComplete(
      new Request('http://localhost/api/live/bridge/commands', {
        method: 'POST',
        headers: { authorization: 'Bearer bridge-secret', 'content-type': 'application/json' },
        body: JSON.stringify({ commandId: taken?.id, ok: true, state: 'live', scene: 'Main' }),
      }),
    );
    expect(done.status).toBe(200);
    const snapshot = (await done.json()) as { scene: string; state: string };
    expect(snapshot).toMatchObject({ scene: 'Main', state: 'live' });
  });
});

describe('bridge control execution', () => {
  it('runs go-live through the obs adapter with configurable scene names', async () => {
    const calls: string[] = [];
    const obs: BridgeAdapter & { currentScene: () => Promise<string> } = {
      id: 'obs',
      configSchema: { type: 'object', properties: {} },
      start() {},
      stop() {},
      async handleAction(action) {
        calls.push(action.type === 'scene.switch' ? `scene:${action.payload?.scene}` : action.type);
      },
      async currentScene() {
        return 'Main Cam';
      },
    };
    registerAdapter(obs);
    const result = await executeControlCommand(
      { id: '1', action: 'go-live', sessionId: '2026-12-20' },
      {
        env: {
          EVEQ_SCENE_STARTING_SOON: 'Hold',
          EVEQ_SCENE_MAIN: 'Main Cam',
          EVEQ_GO_LIVE_COUNTDOWN_SECONDS: '0',
        },
        sleep: async () => undefined,
        announce: async () => {
          calls.push('announce');
        },
      },
    );
    expect(calls).toEqual(['scene:Hold', 'stream.start', 'announce', 'scene:Main Cam']);
    expect(result).toMatchObject({ ok: true, state: 'live', scene: 'Main Cam' });
  });
});
