import { afterEach, describe, expect, it } from 'vitest';
import { POST as bridgePost } from '@/app/api/live/bridge/route';
import { localAuthorized, tokensMatch } from '../packages/eveq-bridge/src/auth';
import { mapMidiMessage, parseMidiMapping } from '../packages/eveq-bridge/src/mapping';
import { redactSecrets } from '../packages/eveq-bridge/src/redact';
import { clearAdapters, getAdapter, listAdapters, registerAdapter, validateAdapterConfig } from '../packages/eveq-bridge/src/registry';
import type { BridgeAdapter } from '../packages/eveq-bridge/src/types';

afterEach(() => {
  clearAdapters();
});

describe('adapter registry', () => {
  it('registers, lists, and replaces adapters by id', () => {
    const first: BridgeAdapter = {
      id: 'obs',
      configSchema: { type: 'object', properties: {} },
      start() {},
      stop() {},
    };
    const second: BridgeAdapter = { ...first, id: 'obs' };
    registerAdapter(first);
    registerAdapter({ ...first, id: 'midi' });
    registerAdapter(second);
    expect(listAdapters().map((row) => row.id).sort()).toEqual(['midi', 'obs']);
    expect(getAdapter('obs')).toBe(second);
  });

  it('reports missing required config keys', () => {
    expect(
      validateAdapterConfig(
        { type: 'object', required: ['mappingPath'], properties: { mappingPath: { type: 'string', description: 'path' } } },
        {},
      ),
    ).toEqual(['mappingPath']);
  });
});

describe('MIDI mapping', () => {
  it('maps note-on and CC values and ignores note-off', () => {
    const mapping = parseMidiMapping({
      notes: { '60': { type: 'scene.switch', payload: { scene: 'Guitar close' } } },
      cc: { '64': { type: 'replay.save' } },
    });
    expect(mapMidiMessage(mapping, { kind: 'noteon', number: 60, value: 127 })).toEqual({
      type: 'scene.switch',
      payload: { scene: 'Guitar close' },
    });
    expect(mapMidiMessage(mapping, { kind: 'cc', number: 64, value: 127 })).toEqual({ type: 'replay.save', payload: undefined });
    expect(mapMidiMessage(mapping, { kind: 'noteoff', number: 60, value: 0 })).toBeNull();
    expect(mapMidiMessage(mapping, { kind: 'noteon', number: 61, value: 127 })).toBeNull();
    const screen = parseMidiMapping({ notes: { '63': { type: 'scene.switch', payload: { scene: 'Screen' } } } });
    expect(mapMidiMessage(screen, { kind: 'noteon', number: 63, value: 127 })).toEqual({
      type: 'scene.switch',
      payload: { scene: 'Screen' },
    });
  });
});

describe('bridge auth', () => {
  it('rejects empty secrets and mismatched tokens', () => {
    expect(tokensMatch('', 'abc')).toBe(false);
    expect(tokensMatch('abc', 'abd')).toBe(false);
    expect(tokensMatch('secret', 'secret')).toBe(true);
    expect(localAuthorized('Bearer secret', 'secret')).toBe(true);
    expect(localAuthorized('Bearer nope', 'secret')).toBe(false);
    expect(localAuthorized('Bearer secret', '')).toBe(false);
  });

  it('redacts secret-looking fields', () => {
    expect(redactSecrets({ password: 'hidden', scene: 'Wide' })).toEqual({ password: '[redacted]', scene: 'Wide' });
  });

  it('keeps the eveq bridge route closed without the flag or secret', async () => {
    const closed = await bridgePost(new Request('http://localhost/api/live/bridge', { method: 'POST' }));
    expect(closed.status).toBe(404);
  });
});
