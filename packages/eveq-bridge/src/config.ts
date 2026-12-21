import { readFileSync } from 'node:fs';
import path from 'node:path';

export type BridgeConfig = {
  bindHost: string;
  bindPort: number;
  eveqBaseUrl: string;
  adapters: Record<string, Record<string, unknown>>;
};

const DEFAULTS: BridgeConfig = {
  bindHost: '127.0.0.1',
  bindPort: 4455,
  eveqBaseUrl: 'http://127.0.0.1:3000',
  adapters: {},
};

/** Load eveq-bridge.config.json. Missing file returns localhost defaults. Secrets stay in env, not this file. */
export function loadBridgeConfig(filePath = process.env.EVEQ_BRIDGE_CONFIG || path.join(process.cwd(), 'eveq-bridge.config.json')): BridgeConfig {
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as Partial<BridgeConfig>;
    return {
      bindHost: String(parsed.bindHost || DEFAULTS.bindHost),
      bindPort: Number(parsed.bindPort) || DEFAULTS.bindPort,
      eveqBaseUrl: String(parsed.eveqBaseUrl || DEFAULTS.eveqBaseUrl),
      adapters: parsed.adapters && typeof parsed.adapters === 'object' ? parsed.adapters : {},
    };
  } catch {
    return { ...DEFAULTS, adapters: {} };
  }
}
