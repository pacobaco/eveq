import type { AdapterContext, BridgeAction, BridgeAdapter } from '../types';
import { safeLog } from '../redact';

type ObsLike = {
  connect(url: string, password?: string): Promise<unknown>;
  disconnect(): Promise<unknown>;
  call(request: string, data?: Record<string, unknown>): Promise<unknown>;
  on(event: string, handler: (data: Record<string, unknown>) => void): void;
};

export type ObsCaptureKind = 'display' | 'window' | 'other';

export type ObsCaptureSource = {
  name: string;
  kind: string;
  capture: ObsCaptureKind;
};

export type ObsAdapter = BridgeAdapter & {
  currentScene: () => Promise<string>;
  listScenes: () => Promise<string[]>;
  listCaptureSources: () => Promise<ObsCaptureSource[]>;
  ensureScreenScene: (sceneName?: string) => Promise<{ scene: string; created: boolean; captures: ObsCaptureSource[] }>;
};

const DISPLAY_KINDS = new Set([
  'monitor_capture',
  'display_capture',
  'screen_capture',
  'xshm_input',
  'pipewire-desktop-capture-source',
  'pipewire-screen-capture-source',
]);
const WINDOW_KINDS = new Set(['window_capture', 'xcomposite_input', 'pipewire-window-capture-source']);

export function classifyCaptureKind(kind: string): ObsCaptureKind {
  const value = kind.trim().toLowerCase();
  if (DISPLAY_KINDS.has(value) || value.includes('monitor') || value.includes('display') || value.includes('screen')) return 'display';
  if (WINDOW_KINDS.has(value) || value.includes('window')) return 'window';
  return 'other';
}

async function loadObs(): Promise<ObsLike> {
  const mod = (await import('obs-websocket-js')) as { default: new () => ObsLike };
  return new mod.default();
}

function defaultScreenScene(config?: Record<string, unknown>): string {
  return String(process.env.EVEQ_SCENE_SCREEN || config?.screenScene || 'Screen').trim() || 'Screen';
}

/** OBS 28+ adapter using obs-websocket v5. Configure in OBS: Tools → WebSocket Server Settings. */
export function createObsAdapter(factory: () => Promise<ObsLike> = loadObs): ObsAdapter {
  let obs: ObsLike | null = null;
  let ctx: AdapterContext | null = null;
  let scene = '';
  let screenScene = 'Screen';

  async function listScenes(): Promise<string[]> {
    if (!obs) return [];
    try {
      const result = (await obs.call('GetSceneList')) as { scenes?: { sceneName?: string }[] };
      return (result.scenes ?? []).map((row) => String(row.sceneName ?? '')).filter(Boolean);
    } catch {
      return [];
    }
  }

  async function listCaptureSources(): Promise<ObsCaptureSource[]> {
    if (!obs) return [];
    try {
      const result = (await obs.call('GetInputList')) as { inputs?: { inputName?: string; inputKind?: string }[] };
      return (result.inputs ?? [])
        .map((row) => {
          const kind = String(row.inputKind ?? '');
          return { name: String(row.inputName ?? ''), kind, capture: classifyCaptureKind(kind) };
        })
        .filter((row) => row.name && row.capture !== 'other');
    } catch {
      return [];
    }
  }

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
    listScenes,
    listCaptureSources,
    async ensureScreenScene(sceneName) {
      const name = String(sceneName || screenScene || 'Screen').trim() || 'Screen';
      screenScene = name;
      const captures = await listCaptureSources();
      if (!obs) return { scene: name, created: false, captures };
      const scenes = await listScenes();
      if (scenes.includes(name)) return { scene: name, created: false, captures };
      try {
        await obs.call('CreateScene', { sceneName: name });
        return { scene: name, created: true, captures };
      } catch (err) {
        safeLog('OBS could not create the Screen scene.', { error: err instanceof Error ? err.message : 'unknown' });
        return { scene: name, created: false, captures };
      }
    },
    id: 'obs',
    configSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'obs-websocket URL. Default ws://127.0.0.1:4455' },
        password: { type: 'string', description: 'OBS WebSocket password. Prefer OBS_WEBSOCKET_PASSWORD env.' },
        screenScene: { type: 'string', description: 'Scene used for screen-cast cuts. Default Screen.' },
      },
    },
    async start(config, context) {
      ctx = context;
      screenScene = defaultScreenScene(config);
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
