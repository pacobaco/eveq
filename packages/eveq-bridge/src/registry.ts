import type { AdapterConfigSchema, BridgeAdapter } from './types';

const adapters = new Map<string, BridgeAdapter>();

/** Register a plug-in adapter by id. Later adapters with the same id replace earlier ones. */
export function registerAdapter(adapter: BridgeAdapter): void {
  adapters.set(adapter.id, adapter);
}

export function getAdapter(id: string): BridgeAdapter | undefined {
  return adapters.get(id);
}

export function listAdapters(): BridgeAdapter[] {
  return [...adapters.values()];
}

export function clearAdapters(): void {
  adapters.clear();
}

/** Check required config keys from the adapter schema. Extra keys are allowed. */
export function validateAdapterConfig(schema: AdapterConfigSchema, config: Record<string, unknown>): string[] {
  const missing: string[] = [];
  for (const key of schema.required ?? []) {
    const value = config[key];
    if (value == null || String(value).trim() === '') missing.push(key);
  }
  return missing;
}
