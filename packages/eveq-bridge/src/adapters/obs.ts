import type { AdapterContext, BridgeAction, BridgeAdapter } from '../types';
import { safeLog } from '../redact';

type ObsLike = {
  connect(url: string, password?: string): Promise<unknown>;
  disconnect(): Promise<unknown>;
  call(request: string, data?: Record<string, unknown>): Promise<unknown>;
  on(event: string, handler: (data: Record<string, unknown>) => void): void;
};

export type ObsAdapter = BridgeAdapter & {
  currentScene: () => Promise<string>;
};

async function loadObs(): Promise<ObsLike> {
  const mod = (await import('obs-websocket-js')) as { default: new () => ObsLike };
  return new mod.default();
}

/** OBS 28+ adapter using obs-websocket v5. Configure in OBS: Tools → WebSocket Server Settings. */
export function createObsAdapter(factory: () => Promise<ObsLike> = loadObs): ObsAdapter {
  let obs: ObsLike | null = null;
  let ctx: AdapterContext | null = null;
  let scene = '';

  return {
    async currentScene() {
      if (!obs) return scene;
      try {
        const result = (await obs.call('GetCurrentProgramScene')) as { currentProgramSceneName?: string };
        scene = String(result?.currentProgramSceneName ?? scene);
      } catch {
        /* keep the last known scene */
      }
      return scene;
    },
    id: 'obs',
    configSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'obs-websocket URL. Default ws://127.0.0.1:4455' },
        password: { type: 'string', description: 'OBS WebSocket password. Prefer OBS_WEBSOCKET_PASSWORD env.' },
      },
    },
    async start(config, context) {
      ctx = context;
      obs = await factory();
      const url = String(config.url || 'ws://127.0.0.1:4455');
      const password = String(process.env.OBS_WEBSOCKET_PASSWORD || config.password || '');
      await obs.connect(url, password || undefined);
      obs.on('CurrentProgramSceneChanged', (data) => {
        scene = String(data.sceneName ?? scene);
        ctx?.emit({ type: 'scene.switch', source: 'obs', payload: { scene: data.sceneName } });
      });
      obs.on('StreamStateChanged', (data) => {
        ctx?.emit({
          type: data.outputActive ? 'stream.start' : 'stream.stop',
          source: 'obs',
        });
      });
      obs.on('ReplayBufferSaved', () => {
        ctx?.emit({ type: 'replay.save', source: 'obs' });
      });
      context.log('OBS adapter connected.');
    },
    async stop() {
      await obs?.disconnect();
      obs = null;
    },
    async handleAction(action: BridgeAction) {
      if (!obs) return;
      try {
        if (action.type === 'scene.switch' && action.payload?.scene) {
          scene = String(action.payload.scene);
          await obs.call('SetCurrentProgramScene', { sceneName: scene });
        } else if (action.type === 'stream.start') {
          await obs.call('StartStream');
        } else if (action.type === 'stream.stop') {
          await obs.call('StopStream');
        } else if (action.type === 'replay.save') {
          await obs.call('SaveReplayBuffer');
        }
      } catch (err) {
        safeLog('OBS action failed.', { error: err instanceof Error ? err.message : 'unknown' });
      }
    },
  };
}
