import { readFileSync } from 'node:fs';
import { mapMidiMessage, parseMidiMapping } from '../mapping';
import type { AdapterContext, BridgeAdapter, MidiMapping } from '../types';

type MidiInputLike = {
  on(event: 'noteon' | 'noteoff' | 'cc', handler: (msg: { note?: number; controller?: number; velocity?: number; value?: number }) => void): void;
  close(): void;
};

async function openMidi(port?: string): Promise<MidiInputLike | null> {
  try {
    const easymidi = (await import('easymidi')) as {
      Input: new (name?: string) => MidiInputLike;
      getInputs(): string[];
    };
    const inputs = easymidi.getInputs();
    const name = port || inputs[0];
    if (!name) return null;
    return new easymidi.Input(name);
  } catch {
    return null;
  }
}

/** MIDI footswitch/controller adapter. Mapping lives in a JSON file, not in source. */
export function createMidiAdapter(opener: (port?: string) => Promise<MidiInputLike | null> = openMidi): BridgeAdapter {
  let input: MidiInputLike | null = null;
  let mapping: MidiMapping = {};
  let ctx: AdapterContext | null = null;
  let onAction: ((action: { type: string; payload?: Record<string, unknown> }) => void) | undefined;

  return {
    id: 'midi',
    configSchema: {
      type: 'object',
      required: ['mappingPath'],
      properties: {
        mappingPath: { type: 'string', description: 'Path to MIDI mapping JSON.' },
        port: { type: 'string', description: 'Optional MIDI input port name.' },
      },
    },
    async start(config, context) {
      ctx = context;
      mapping = parseMidiMapping(JSON.parse(readFileSync(String(config.mappingPath), 'utf8')));
      input = await opener(typeof config.port === 'string' ? config.port : undefined);
      if (!input) {
        context.log('MIDI input is unavailable on this host. Mapping is loaded; no device is open.');
        return;
      }
      const dispatch = (kind: 'noteon' | 'noteoff' | 'cc', number: number, value: number) => {
        const action = mapMidiMessage(mapping, { kind, number, value });
        if (!action) return;
        onAction?.(action);
        if (action.type === 'scene.switch' || action.type === 'stream.start' || action.type === 'stream.stop' || action.type === 'replay.save' || action.type === 'nowplaying.update' || action.type === 'alert.goLive') {
          ctx?.emit({ type: action.type, source: 'midi', payload: action.payload });
        }
      };
      input.on('noteon', (msg) => dispatch('noteon', Number(msg.note ?? 0), Number(msg.velocity ?? 0)));
      input.on('noteoff', (msg) => dispatch('noteoff', Number(msg.note ?? 0), 0));
      input.on('cc', (msg) => dispatch('cc', Number(msg.controller ?? 0), Number(msg.value ?? 0)));
      context.log('MIDI adapter started.');
    },
    stop() {
      input?.close();
      input = null;
    },
  };
}

export function attachMidiActionHandler(adapter: BridgeAdapter, handler: (action: { type: string; payload?: Record<string, unknown> }) => void) {
  (adapter as BridgeAdapter & { setActionHandler?: typeof handler }).setActionHandler = handler;
}
