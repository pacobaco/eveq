import type { OverlayState } from './types';
import { emptyOverlay } from './extras-store';

function clip(value: unknown, max: number): string {
  return String(value ?? '').trim().slice(0, max);
}

export function parseOverlayInput(input: Record<string, unknown> | URLSearchParams): OverlayState {
  const read = (key: string) => (input instanceof URLSearchParams ? input.get(key) : input[key]);
  const pedalsRaw = read('pedals');
  const pedals = Array.isArray(pedalsRaw)
    ? pedalsRaw.map((row) => clip(row, 80)).filter(Boolean).slice(0, 16)
    : clip(pedalsRaw, 400)
        .split(/[,>|]/)
        .map((row) => row.trim())
        .filter(Boolean)
        .slice(0, 16);
  return {
    title: clip(read('title'), 160),
    key: clip(read('key'), 40),
    bpm: clip(read('bpm'), 8).replace(/[^\d.]/g, ''),
    amp: clip(read('amp'), 160),
    pedals,
    updatedAt: new Date().toISOString(),
  };
}

export function mergeOverlay(stored: OverlayState | null, query: URLSearchParams): OverlayState {
  const base = stored ?? emptyOverlay();
  const fromQuery = parseOverlayInput(query);
  return {
    title: fromQuery.title || base.title,
    key: fromQuery.key || base.key,
    bpm: fromQuery.bpm || base.bpm,
    amp: fromQuery.amp || base.amp,
    pedals: fromQuery.pedals.length ? fromQuery.pedals : base.pedals,
    updatedAt: base.updatedAt,
  };
}
