import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { liveDatabaseUrl, postgresExtrasFromUrl } from './postgres';
import type { GoingLiveRecord, OverlayState } from './types';

type Env = Record<string, string | undefined>;

export type LiveExtrasStore = {
  getGoingLive(sessionId: string): GoingLiveRecord | null | Promise<GoingLiveRecord | null>;
  markGoingLive(record: GoingLiveRecord): void | Promise<void>;
  getOverlay(): OverlayState | null | Promise<OverlayState | null>;
  setOverlay(state: OverlayState): void | Promise<void>;
};

type ExtrasFile = {
  goingLive: GoingLiveRecord[];
  overlay: OverlayState | null;
};

export function emptyOverlay(): OverlayState {
  return { title: '', key: '', bpm: '', amp: '', pedals: [], updatedAt: '' };
}

export function liveExtrasPath(env: Env = process.env as Env): string {
  const configured = env.LIVE_EXTRAS_PATH?.trim();
  if (configured) return configured;
  return path.join(process.cwd(), 'data', 'live-extras.json');
}

function readExtras(filePath: string): ExtrasFile {
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as Partial<ExtrasFile>;
    return {
      goingLive: Array.isArray(parsed.goingLive) ? parsed.goingLive : [],
      overlay: parsed.overlay && typeof parsed.overlay === 'object' ? parsed.overlay : null,
    };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return { goingLive: [], overlay: null };
    throw err;
  }
}

function writeExtras(filePath: string, data: ExtrasFile) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  renameSync(tmp, filePath);
}

export function memoryExtrasStore(initial?: Partial<ExtrasFile>): LiveExtrasStore {
  let data: ExtrasFile = {
    goingLive: structuredClone(initial?.goingLive ?? []),
    overlay: initial?.overlay ? structuredClone(initial.overlay) : null,
  };
  return {
    getGoingLive: (sessionId) => data.goingLive.find((row) => row.sessionId === sessionId) ?? null,
    markGoingLive: (record) => {
      data = {
        ...data,
        goingLive: [...data.goingLive.filter((row) => row.sessionId !== record.sessionId), structuredClone(record)],
      };
    },
    getOverlay: () => (data.overlay ? structuredClone(data.overlay) : null),
    setOverlay: (state) => {
      data = { ...data, overlay: structuredClone(state) };
    },
  };
}

export function fileExtrasStore(filePath: string): LiveExtrasStore {
  return {
    getGoingLive(sessionId) {
      return readExtras(filePath).goingLive.find((row) => row.sessionId === sessionId) ?? null;
    },
    markGoingLive(record) {
      const data = readExtras(filePath);
      data.goingLive = [...data.goingLive.filter((row) => row.sessionId !== record.sessionId), record];
      writeExtras(filePath, data);
    },
    getOverlay() {
      return readExtras(filePath).overlay;
    },
    setOverlay(state) {
      const data = readExtras(filePath);
      data.overlay = state;
      writeExtras(filePath, data);
    },
  };
}

export function openLiveExtras(env: Env = process.env as Env): LiveExtrasStore {
  const url = liveDatabaseUrl(env);
  if (url) return postgresExtrasFromUrl(url);
  return fileExtrasStore(liveExtrasPath(env));
}
