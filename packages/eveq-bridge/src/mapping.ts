import type { BridgeAction, MidiMapping } from './types';

function asAction(value: unknown): BridgeAction | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const type = String(row.type ?? '').trim();
  if (!type) return null;
  const payload = row.payload && typeof row.payload === 'object' ? (row.payload as Record<string, unknown>) : undefined;
  return { type: type as BridgeAction['type'], payload };
}

/** Parse a MIDI mapping file: notes and CC numbers to actions. Invalid rows are dropped. */
export function parseMidiMapping(raw: unknown): MidiMapping {
  if (!raw || typeof raw !== 'object') return {};
  const input = raw as Record<string, unknown>;
  const notes: Record<string, BridgeAction> = {};
  const cc: Record<string, BridgeAction> = {};
  if (input.notes && typeof input.notes === 'object') {
    for (const [key, value] of Object.entries(input.notes as Record<string, unknown>)) {
      const action = asAction(value);
      if (action && /^\d+$/.test(key)) notes[key] = action;
    }
  }
  if (input.cc && typeof input.cc === 'object') {
    for (const [key, value] of Object.entries(input.cc as Record<string, unknown>)) {
      const action = asAction(value);
      if (action && /^\d+$/.test(key)) cc[key] = action;
    }
  }
  return { notes, cc };
}

/** Map a MIDI note-on or CC message to an action. Note-off and unmapped messages return null. */
export function mapMidiMessage(
  mapping: MidiMapping,
  message: { kind: 'noteon' | 'noteoff' | 'cc'; number: number; value: number },
): BridgeAction | null {
  if (message.kind === 'noteoff' || message.value <= 0) return null;
  if (message.kind === 'noteon') return mapping.notes?.[String(message.number)] ?? null;
  if (message.kind === 'cc') return mapping.cc?.[String(message.number)] ?? null;
  return null;
}
