import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export type HelperStore = {
  baseUrl: string;
  bridgeSecret: string;
  obsPassword: string;
  autoStart: boolean;
  screenScene: string;
};

const EMPTY: HelperStore = {
  baseUrl: '',
  bridgeSecret: '',
  obsPassword: '',
  autoStart: false,
  screenScene: 'Screen',
};

export function helperStorePath(dir: string): string {
  return path.join(dir, 'helper.json');
}

export function readHelperStore(dir: string): HelperStore {
  try {
    const parsed = JSON.parse(readFileSync(helperStorePath(dir), 'utf8')) as Partial<HelperStore>;
    return {
      baseUrl: String(parsed.baseUrl ?? ''),
      bridgeSecret: String(parsed.bridgeSecret ?? ''),
      obsPassword: String(parsed.obsPassword ?? ''),
      autoStart: Boolean(parsed.autoStart),
      screenScene: String(parsed.screenScene ?? 'Screen') || 'Screen',
    };
  } catch {
    return { ...EMPTY };
  }
}

export function writeHelperStore(dir: string, store: HelperStore): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(helperStorePath(dir), `${JSON.stringify(store, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
}

export function publicHelperStatus(store: HelperStore) {
  return {
    paired: Boolean(store.baseUrl && store.bridgeSecret),
    baseUrl: store.baseUrl,
    autoStart: store.autoStart,
    screenScene: store.screenScene,
    hasObsPassword: Boolean(store.obsPassword),
  };
}
