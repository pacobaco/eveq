import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as controlPost } from '@/app/api/control/[action]/route';
import { POST as sessionPost } from '@/app/api/control/session/route';
import { GET as setupStatus } from '@/app/api/setup/status/route';
import { POST as pairPost } from '@/app/api/live/bridge/pair/route';
import {
  buildEnvSnippet,
  completeControl,
  isSetupLocked,
  listControlCommands,
  normalizeSetupDraft,
  resetControlQueue,
} from 'eveq/server';
import { executeControlCommand } from '../packages/eveq-bridge/src/control';
import { pairWithEveq } from '../packages/eveq-bridge/src/pairing';
import { classifyCaptureKind } from '../packages/eveq-bridge/src/adapters/obs';
import { parseMidiMapping } from '../packages/eveq-bridge/src/mapping';
import { publicHelperStatus } from '../packages/eveq-helper/src/store';
import { clearAdapters, registerAdapter } from '../packages/eveq-bridge/src/registry';
import type { BridgeAdapter } from '../packages/eveq-bridge/src/types';

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv('LIVE_SESSIONS_ENABLED', '');
  vi.stubEnv('EVEQ_CONTROL_TOKEN', '');
  vi.stubEnv('EVEQ_BRIDGE_SECRET', '');
  vi.stubEnv('EVEQ_PAIRING_CODE', '');
  vi.stubEnv('EVEQ_CONTROL_MEMORY', '1');
  resetControlQueue({ EVEQ_CONTROL_MEMORY: '1' });
  clearAdapters();
});

afterEach(() => {
  vi.unstubAllEnvs();
  clearAdapters();
});

describe('setup wizard helpers', () => {
  it('redacts secrets in the visible env snippet and locks after configuration', async () => {
    const draft = normalizeSetupDraft({
      platform: 'youtube',
      youtubeChannelId: 'UCabcdefghijklmnopqrstuv',
      controlToken: 'control-token-value',
      bridgeSecret: 'bridge-secret-value',
      pairingCode: 'PAIRCODE',
      screenScene: 'Screen',
    });
    const visible = buildEnvSnippet(draft, { redact: true });
    expect(visible).toContain('EVEQ_CONTROL_TOKEN=********');
    expect(visible).not.toContain('control-token-value');
    expect(visible).not.toContain('bridge-secret-value');
    expect(buildEnvSnippet(draft)).toContain('EVEQ_PAIRING_CODE=PAIRCODE');
    expect(isSetupLocked({})).toBe(false);
    expect(isSetupLocked({ LIVE_SESSIONS_ENABLED: 'true', EVEQ_CONTROL_TOKEN: 'token' })).toBe(true);

    const status = await setupStatus();
    const payload = (await status.json()) as Record<string, unknown>;
    expect(payload).not.toHaveProperty('controlToken');
    expect(payload).not.toHaveProperty('bridgeSecret');
    expect(payload).not.toHaveProperty('pairingCode');
  });
});

describe('control session and screen switching', () => {
  it('sets a cookie session without echoing the token', async () => {
    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    vi.stubEnv('EVEQ_CONTROL_TOKEN', 'control-secret');
    const response = await sessionPost(
      new Request('http://localhost/api/control/session', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token: 'control-secret' }),
      }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('set-cookie') || '').toContain('eveq_control=');
    expect(JSON.stringify(await response.json())).not.toContain('control-secret');
  });

  it('queues a Screen scene switch and allows a later camera switch', async () => {
    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    vi.stubEnv('EVEQ_CONTROL_TOKEN', 'control-secret');
    vi.stubEnv('EVEQ_SCENE_SCREEN', 'Screen');
    const screen = await controlPost(
      new Request('http://localhost/api/control/switch-scene', {
        method: 'POST',
        headers: { authorization: 'Bearer control-secret', 'content-type': 'application/json' },
        body: JSON.stringify({ target: 'screen' }),
      }),
      { params: Promise.resolve({ action: 'switch-scene' }) },
    );
    expect(screen.status).toBe(200);
    const screenBody = (await screen.json()) as { scene: string; commandId: string };
    expect(screenBody.scene).toBe('Screen');
    completeControl(screenBody.commandId, { ok: true, state: 'live', scene: 'Screen' }, { EVEQ_CONTROL_MEMORY: '1' });

    const camera = await controlPost(
      new Request('http://localhost/api/control/switch-camera', {
        method: 'POST',
        headers: { authorization: 'Bearer control-secret', 'content-type': 'application/json' },
        body: JSON.stringify({ target: 'camera' }),
      }),
      { params: Promise.resolve({ action: 'switch-camera' }) },
    );
    expect(camera.status).toBe(200);
    expect(listControlCommands({ EVEQ_CONTROL_MEMORY: '1' }).map((row) => row.scene)).toEqual(['Screen', 'Main']);
  });

  it('cuts the OBS adapter to the Screen scene', async () => {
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
        return 'Screen';
      },
    };
    registerAdapter(obs);
    const result = await executeControlCommand(
      { id: '2', action: 'switch-scene', sessionId: '2026-12-20', scene: 'Screen' },
      { env: { EVEQ_SCENE_SCREEN: 'Screen' } },
    );
    expect(calls).toEqual(['scene:Screen']);
    expect(result).toMatchObject({ ok: true, scene: 'Screen' });
  });
});

describe('pairing and helper status', () => {
  it('keeps pairing closed until the code and secret are set, then returns the secret only to the helper', async () => {
    const closed = await pairPost(
      new Request('http://localhost/api/live/bridge/pair', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: 'PAIRCODE' }),
      }),
    );
    expect(closed.status).toBe(404);

    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    vi.stubEnv('EVEQ_PAIRING_CODE', 'PAIRCODE');
    vi.stubEnv('EVEQ_BRIDGE_SECRET', 'bridge-secret');
    const denied = await pairPost(
      new Request('http://localhost/api/live/bridge/pair', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: 'WRONG' }),
      }),
    );
    expect(denied.status).toBe(401);

    const paired = await pairWithEveq({
      baseUrl: 'http://localhost',
      code: 'PAIRCODE',
      fetchImpl: async () =>
        pairPost(
          new Request('http://localhost/api/live/bridge/pair', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ code: 'PAIRCODE' }),
          }),
        ),
    });
    expect(paired.ok).toBe(true);
    expect(paired.bridgeSecret).toBe('bridge-secret');
    expect(publicHelperStatus({ baseUrl: 'http://localhost', bridgeSecret: 'bridge-secret', obsPassword: '', autoStart: true, screenScene: 'Screen' })).toEqual({
      paired: true,
      baseUrl: 'http://localhost',
      autoStart: true,
      screenScene: 'Screen',
      hasObsPassword: false,
    });
  });
});

describe('PWA, MIDI screen mapping, and CI matrix', () => {
  it('ships a control manifest, service worker, and Screen MIDI example', () => {
    const manifest = JSON.parse(readFileSync(path.join(process.cwd(), 'public/control.webmanifest'), 'utf8')) as { start_url: string; display: string };
    expect(manifest.start_url).toBe('/control');
    expect(manifest.display).toBe('standalone');
    expect(readFileSync(path.join(process.cwd(), 'public/control-sw.js'), 'utf8')).toContain('/control');
    const mapping = parseMidiMapping(JSON.parse(readFileSync(path.join(process.cwd(), 'config/midi-mapping.example.json'), 'utf8')));
    expect(mapping.notes?.['63']).toEqual({ type: 'scene.switch', payload: { scene: 'Screen' } });
    expect(classifyCaptureKind('monitor_capture')).toBe('display');
    expect(classifyCaptureKind('window_capture')).toBe('window');
  });

  it('does not use the retired macos-13 runner and keeps user-facing docs free of preview hostnames', () => {
    const ci = readFileSync(path.join(process.cwd(), '.github/workflows/ci.yml'), 'utf8');
    expect(ci).not.toContain('macos-13');
    const readme = readFileSync(path.join(process.cwd(), 'README.md'), 'utf8');
    expect(readme).toContain('Own your stage');
    expect(readme).toContain('Deploy with Vercel');
    expect(readme).toContain('docker run --rm -p 3000:3000 --env-file .env.local eveq');
    expect(readme).toContain('johnnybabylon.com/live');
    expect(readme).toContain('All rights reserved, private repo');
    expect(readme).not.toContain('vercel.app');
    expect(readme.toLowerCase()).not.toMatch(/\b(price|trial|\$\d)/);
  });
});
