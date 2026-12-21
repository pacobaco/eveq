import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { LiveSession } from './types';

type Env = Record<string, string | undefined>;

export function liveSetlistPath(env: Env = process.env as Env): string {
  const configured = env.LIVE_SETLIST_PATH?.trim();
  if (configured) return configured;
  return path.join(process.cwd(), 'data', 'live-setlists.json');
}

function asList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((row) => String(row ?? '').trim()).filter(Boolean).slice(0, 80);
}

/** Optional sidecar file: { "2026-12-20": ["Song"] }. Missing file is an empty map. */
export function readSetlistFile(env: Env = process.env as Env): Record<string, string[]> {
  try {
    const parsed = JSON.parse(readFileSync(liveSetlistPath(env), 'utf8')) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string[]> = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(id)) out[id] = asList(value);
    }
    return out;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return {};
    return {};
  }
}

export function parseSetList(value: unknown): string[] {
  if (typeof value === 'string') {
    return value
      .split(/\r?\n/)
      .map((row) => row.replace(/^\s*\d+[.)]\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 80);
  }
  return asList(value);
}

export function sessionSetList(session: LiveSession, env: Env = process.env as Env): string[] {
  if (session.setList?.length) return session.setList;
  return readSetlistFile(env)[session.id] ?? [];
}
