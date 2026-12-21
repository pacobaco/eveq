import { createCameraAdapter } from './adapters/camera';
import { createHttpAdapter } from './adapters/http';
import { createLightsAdapter } from './adapters/lights';
import { createMidiAdapter } from './adapters/midi';
import { createObsAdapter } from './adapters/obs';
import { postBridgeEvent } from './client';
import { pollControlLoop } from './poll';
import { loadBridgeConfig, type BridgeConfig } from './config';
import { safeLog } from './redact';
import { getAdapter, listAdapters, registerAdapter, validateAdapterConfig } from './registry';
import type { BridgeAction, BridgeEvent } from './types';

export function registerBuiltinAdapters(): void {
  registerAdapter(createObsAdapter());
  registerAdapter(createMidiAdapter());
  registerAdapter(createHttpAdapter());
  registerAdapter(createCameraAdapter());
  registerAdapter(createLightsAdapter());
}

async function fanout(action: BridgeAction): Promise<void> {
  for (const adapter of listAdapters()) {
    await adapter.handleAction?.(action);
  }
}

/** Start configured adapters. Bind address defaults to localhost. */
export async function startBridge(config: BridgeConfig = loadBridgeConfig()): Promise<void> {
  if (!listAdapters().length) registerBuiltinAdapters();
  const secret = process.env.EVEQ_BRIDGE_SECRET?.trim() || '';

  const emit = (event: Omit<BridgeEvent, 'at'> & { at?: string }) => {
    const full: BridgeEvent = { ...event, at: event.at || new Date().toISOString() };
    safeLog('bridge event', { type: full.type, source: full.source });
    void postBridgeEvent({ baseUrl: config.eveqBaseUrl, secret }, full);
    if (full.type === 'scene.switch') {
      void fanout({ type: 'scene.switch', payload: full.payload });
      void fanout({ type: 'lights.scene', payload: full.payload });
    }
  };

  for (const [id, adapterConfig] of Object.entries(config.adapters)) {
    const adapter = getAdapter(id);
    if (!adapter) {
      safeLog('Unknown adapter skipped.', { id });
      continue;
    }
    const missing = validateAdapterConfig(adapter.configSchema, adapterConfig);
    if (missing.length) {
      safeLog('Adapter config is incomplete.', { id, missing });
      continue;
    }
    await adapter.start(adapterConfig, { emit, log: (message) => safeLog(message) });
  }

  if (secret && config.eveqBaseUrl) {
    void pollControlLoop({
      baseUrl: config.eveqBaseUrl,
      secret,
      announce: async () => {
        await fetch(`${config.eveqBaseUrl.replace(/\/$/, '')}/api/live/going-live`, {
          method: 'POST',
          headers: {
            authorization: `Bearer ${process.env.LIVE_ADMIN_SECRET || process.env.EVEQ_BRIDGE_SECRET || ''}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({}),
        }).catch(() => undefined);
      },
    });
  }
}

export async function stopBridge(): Promise<void> {
  for (const adapter of listAdapters()) await adapter.stop();
}
