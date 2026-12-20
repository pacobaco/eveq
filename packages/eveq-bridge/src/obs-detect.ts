import { classifyCaptureKind, type ObsCaptureSource } from './adapters/obs';

export type ObsDetectResult = {
  ok: boolean;
  url: string;
  scenes: string[];
  captures: ObsCaptureSource[];
  screenScenePresent: boolean;
  error?: string;
};

type ObsLike = {
  connect(url: string, password?: string): Promise<unknown>;
  disconnect(): Promise<unknown>;
  call(request: string, data?: Record<string, unknown>): Promise<unknown>;
};

async function loadObs(): Promise<ObsLike> {
  const mod = (await import('obs-websocket-js')) as { default: new () => ObsLike };
  return new mod.default();
}

const CANDIDATE_URLS = ['ws://127.0.0.1:4455', 'ws://localhost:4455'];

/** Probe local OBS websocket endpoints. Missing OBS returns ok: false and does not throw. */
export async function detectObs(options: {
  password?: string;
  urls?: string[];
  screenScene?: string;
  factory?: () => Promise<ObsLike>;
} = {}): Promise<ObsDetectResult> {
  const urls = options.urls?.length ? options.urls : CANDIDATE_URLS;
  const password = options.password ?? process.env.OBS_WEBSOCKET_PASSWORD ?? '';
  const screenScene = options.screenScene || process.env.EVEQ_SCENE_SCREEN || 'Screen';
  const factory = options.factory ?? loadObs;
  let lastError = 'OBS websocket was not reachable.';

  for (const url of urls) {
    const obs = await factory();
    try {
      await obs.connect(url, password || undefined);
      const sceneResult = (await obs.call('GetSceneList')) as { scenes?: { sceneName?: string }[] };
      const inputResult = (await obs.call('GetInputList')) as { inputs?: { inputName?: string; inputKind?: string }[] };
      const scenes = (sceneResult.scenes ?? []).map((row) => String(row.sceneName ?? '')).filter(Boolean);
      const captures = (inputResult.inputs ?? [])
        .map((row) => {
          const kind = String(row.inputKind ?? '');
          return { name: String(row.inputName ?? ''), kind, capture: classifyCaptureKind(kind) };
        })
        .filter((row) => row.name && row.capture !== 'other');
      await obs.disconnect().catch(() => undefined);
      return {
        ok: true,
        url,
        scenes,
        captures,
        screenScenePresent: scenes.includes(screenScene),
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'unknown';
      await obs.disconnect().catch(() => undefined);
    }
  }

  return { ok: false, url: urls[0] || CANDIDATE_URLS[0], scenes: [], captures: [], screenScenePresent: false, error: lastError };
}
