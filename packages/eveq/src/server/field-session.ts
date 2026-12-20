import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export type FieldSession = {
  sessionId: string;
  status: 'live' | 'ended';
  source: 'mobile';
  location: string;
  startedAt: string;
  endedAt: string;
};

type FieldFile = { sessions: FieldSession[] };
type Env = Record<string, string | undefined>;

const memory: FieldFile = { sessions: [] };

export function fieldStorePath(env: Env = process.env as Env): string {
  return env.EVEQ_FIELD_PATH?.trim() || path.join(process.cwd(), 'data', 'live-field.json');
}

function readField(env: Env = process.env as Env): FieldFile {
  if (env.EVEQ_CONTROL_MEMORY === '1') return memory;
  try {
    const parsed = JSON.parse(readFileSync(fieldStorePath(env), 'utf8')) as Partial<FieldFile>;
    return { sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [] };
  } catch {
    return { sessions: [] };
  }
}

function writeField(data: FieldFile, env: Env = process.env as Env): void {
  if (env.EVEQ_CONTROL_MEMORY === '1') {
    memory.sessions = data.sessions;
    return;
  }
  const filePath = fieldStorePath(env);
  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  renameSync(tmp, filePath);
}

export function resetFieldSessions(env: Env = process.env as Env): void {
  writeField({ sessions: [] }, env);
}

export function getFieldSession(sessionId: string, env: Env = process.env as Env): FieldSession | null {
  return readField(env).sessions.find((row) => row.sessionId === sessionId) ?? null;
}

export function listEndedFieldSessions(env: Env = process.env as Env): FieldSession[] {
  return readField(env).sessions.filter((row) => row.status === 'ended');
}

/** Mark a mobile field session live. A second start for the same session is a no-op. */
export function startFieldSession(
  sessionId: string,
  location: string,
  env: Env = process.env as Env,
  now = new Date(),
): { session: FieldSession; idempotent: boolean } {
  const data = readField(env);
  const existing = data.sessions.find((row) => row.sessionId === sessionId);
  if (existing?.status === 'live') return { session: existing, idempotent: true };
  const session: FieldSession = {
    sessionId,
    status: 'live',
    source: 'mobile',
    location: location.trim().slice(0, 120),
    startedAt: existing?.startedAt || now.toISOString(),
    endedAt: '',
  };
  data.sessions = [...data.sessions.filter((row) => row.sessionId !== sessionId), session];
  writeField(data, env);
  return { session, idempotent: false };
}

/** Mark a field session ended so the archive job can look up the replay. */
export function stopFieldSession(
  sessionId: string,
  env: Env = process.env as Env,
  now = new Date(),
): { session: FieldSession | null; idempotent: boolean } {
  const data = readField(env);
  const existing = data.sessions.find((row) => row.sessionId === sessionId);
  if (!existing) return { session: null, idempotent: false };
  if (existing.status === 'ended') return { session: existing, idempotent: true };
  const session = { ...existing, status: 'ended' as const, endedAt: now.toISOString() };
  data.sessions = [...data.sessions.filter((row) => row.sessionId !== sessionId), session];
  writeField(data, env);
  return { session, idempotent: false };
}
