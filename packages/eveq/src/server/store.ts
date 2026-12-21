import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { liveDatabaseUrl, postgresLiveStoreFromUrl } from './postgres';
import type { LiveSession, LiveStore } from './types';

type LiveFile = { sessions: LiveSession[] };

export function normalizeSession(session: LiveSession): LiveSession {
  return {
    ...session,
    chat: Array.isArray(session.chat) ? session.chat : [],
    setList: Array.isArray(session.setList) ? session.setList.map((row) => String(row).trim()).filter(Boolean) : [],
  };
}

export function memoryLiveStore(initial: LiveSession[] = []): LiveStore {
  const sessions = new Map(initial.map((session) => [session.id, structuredClone(normalizeSession(session))]));
  return {
    list: () => [...sessions.values()].sort((a, b) => b.date.localeCompare(a.date) || b.archivedAt.localeCompare(a.archivedAt)),
    get: (id) => {
      const found = sessions.get(id);
      return found ? structuredClone(found) : null;
    },
    upsert: (session) => {
      sessions.set(session.id, structuredClone(normalizeSession(session)));
    },
  };
}

export function liveStorePath(env: Record<string, string | undefined> = process.env as Record<string, string | undefined>) {
  const configured = env.LIVE_STORE_PATH?.trim();
  if (configured) return configured;
  return path.join(process.cwd(), 'data', 'live-sessions.json');
}

function readFile(filePath: string): LiveFile {
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as Partial<LiveFile>;
    return { sessions: Array.isArray(parsed.sessions) ? parsed.sessions.map((session) => normalizeSession(session)) : [] };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return { sessions: [] };
    throw err;
  }
}

function writeFile(filePath: string, data: LiveFile) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  renameSync(tmp, filePath);
}

export function fileLiveStore(filePath: string): LiveStore {
  return {
    list() {
      return readFile(filePath).sessions.sort((a, b) => b.date.localeCompare(a.date) || b.archivedAt.localeCompare(a.archivedAt));
    },
    get(id) {
      return readFile(filePath).sessions.find((session) => session.id === id) ?? null;
    },
    upsert(session) {
      const data = readFile(filePath);
      const next = normalizeSession(session);
      const index = data.sessions.findIndex((row) => row.id === next.id);
      if (index >= 0) data.sessions[index] = next;
      else data.sessions.push(next);
      writeFile(filePath, data);
    },
  };
}

/** Postgres when POSTGRES_URL or DATABASE_URL is set. Otherwise the local JSON file. */
export function openLiveStore(env: Record<string, string | undefined> = process.env as Record<string, string | undefined>): LiveStore {
  const url = liveDatabaseUrl(env);
  if (url) return postgresLiveStoreFromUrl(url);
  return fileLiveStore(liveStorePath(env));
}

export async function listLiveSessions(store: LiveStore = openLiveStore()): Promise<LiveSession[]> {
  return store.list();
}

export async function getLiveSession(id: string, store: LiveStore = openLiveStore()): Promise<LiveSession | null> {
  return store.get(id);
}

export async function latestLiveSession(store: LiveStore = openLiveStore()): Promise<LiveSession | null> {
  const sessions = await store.list();
  return sessions[0] ?? null;
}
