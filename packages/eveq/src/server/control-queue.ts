import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const CONTROL_ACTIONS = ['go-live', 'stop', 'save-replay', 'switch-camera', 'switch-scene'] as const;
export type ControlAction = (typeof CONTROL_ACTIONS)[number];

const REPEATABLE_ACTIONS = new Set<ControlAction>(['switch-camera', 'switch-scene']);

export type ControlCommand = {
  id: string;
  action: ControlAction;
  sessionId: string;
  scene?: string;
  createdAt: string;
  status: 'queued' | 'running' | 'done' | 'failed';
};

export type ControlSnapshot = {
  ok: boolean;
  state: 'idle' | 'starting' | 'live' | 'stopping' | 'ended';
  scene: string;
  commandId?: string;
  action?: ControlAction;
  idempotent?: boolean;
};

type QueueFile = {
  commands: ControlCommand[];
  snapshot: ControlSnapshot;
  seen: Record<string, string>;
};

type Env = Record<string, string | undefined>;

const memory: QueueFile = {
  commands: [],
  snapshot: { ok: true, state: 'idle', scene: '' },
  seen: {},
};

const hits = new Map<string, number[]>();

export function isControlAction(value: string): value is ControlAction {
  return (CONTROL_ACTIONS as readonly string[]).includes(value);
}

export function controlStorePath(env: Env = process.env as Env): string {
  return env.EVEQ_CONTROL_PATH?.trim() || path.join(process.cwd(), 'data', 'live-control.json');
}

function readQueue(env: Env = process.env as Env): QueueFile {
  if (env.EVEQ_CONTROL_MEMORY === '1') return memory;
  try {
    const parsed = JSON.parse(readFileSync(controlStorePath(env), 'utf8')) as Partial<QueueFile>;
    return {
      commands: Array.isArray(parsed.commands) ? parsed.commands : [],
      snapshot: parsed.snapshot && typeof parsed.snapshot === 'object' ? parsed.snapshot : { ok: true, state: 'idle', scene: '' },
      seen: parsed.seen && typeof parsed.seen === 'object' ? parsed.seen : {},
    };
  } catch {
    return { commands: [], snapshot: { ok: true, state: 'idle', scene: '' }, seen: {} };
  }
}

function writeQueue(data: QueueFile, env: Env = process.env as Env): void {
  if (env.EVEQ_CONTROL_MEMORY === '1') {
    memory.commands = data.commands;
    memory.snapshot = data.snapshot;
    memory.seen = data.seen;
    return;
  }
  const filePath = controlStorePath(env);
  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  renameSync(tmp, filePath);
}

export function resetControlQueue(env: Env = process.env as Env): void {
  writeQueue({ commands: [], snapshot: { ok: true, state: 'idle', scene: '' }, seen: {} }, env);
  hits.clear();
}

/** Simple sliding-window limiter. Default 10 requests per minute per key. */
export function controlRateLimited(key: string, now = Date.now(), limit = 10, windowMs = 60_000): boolean {
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function idempotencyKey(sessionId: string, action: ControlAction): string {
  return `${sessionId}:${action}`;
}

/** Enqueue a command, or return the existing one for the same session and action. */
export function enqueueControl(
  action: ControlAction,
  sessionId: string,
  scene: string | undefined,
  env: Env = process.env as Env,
): { command: ControlCommand; snapshot: ControlSnapshot; idempotent: boolean } {
  const data = readQueue(env);
  const key = idempotencyKey(sessionId, action);
  const existingId = data.seen[key];
  const existing = existingId ? data.commands.find((row) => row.id === existingId) : undefined;
  const inFlight = existing && (existing.status === 'queued' || existing.status === 'running');
  const replayDone = existing && existing.status === 'done' && !REPEATABLE_ACTIONS.has(action);
  if (existing && (inFlight || replayDone)) {
    return {
      command: existing,
      snapshot: { ...data.snapshot, commandId: existing.id, action, idempotent: true },
      idempotent: true,
    };
  }
  const command: ControlCommand = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    sessionId,
    scene,
    createdAt: new Date().toISOString(),
    status: 'queued',
  };
  data.commands.push(command);
  data.seen[key] = command.id;
  if (action === 'go-live') data.snapshot = { ok: true, state: 'starting', scene: scene || data.snapshot.scene, commandId: command.id, action };
  if (action === 'stop') data.snapshot = { ok: true, state: 'stopping', scene: data.snapshot.scene, commandId: command.id, action };
  writeQueue(data, env);
  return { command, snapshot: { ...data.snapshot, commandId: command.id, action, idempotent: false }, idempotent: false };
}

export function takeQueuedControl(env: Env = process.env as Env): ControlCommand | null {
  const data = readQueue(env);
  const next = data.commands.find((row) => row.status === 'queued');
  if (!next) return null;
  next.status = 'running';
  writeQueue(data, env);
  return next;
}

export function completeControl(
  commandId: string,
  result: { ok: boolean; state: ControlSnapshot['state']; scene: string },
  env: Env = process.env as Env,
): ControlSnapshot {
  const data = readQueue(env);
  const command = data.commands.find((row) => row.id === commandId);
  if (command) command.status = result.ok ? 'done' : 'failed';
  data.snapshot = { ok: result.ok, state: result.state, scene: result.scene, commandId, action: command?.action };
  writeQueue(data, env);
  return data.snapshot;
}

export function readControlSnapshot(env: Env = process.env as Env): ControlSnapshot {
  return readQueue(env).snapshot;
}

export function listControlCommands(env: Env = process.env as Env): ControlCommand[] {
  return readQueue(env).commands;
}
