import { getAdapter } from './registry';
import { safeLog } from './redact';

export type ControlAction = 'go-live' | 'stop' | 'save-replay' | 'switch-camera' | 'switch-scene';

export type QueuedCommand = {
  id: string;
  action: ControlAction;
  sessionId: string;
  scene?: string;
};

export type ControlResult = {
  ok: boolean;
  state: 'idle' | 'starting' | 'live' | 'stopping' | 'ended';
  scene: string;
};

export type SceneNames = {
  startingSoon: string;
  main: string;
  ending: string;
  camera: string;
  screen: string;
};

export function readSceneNames(env: Record<string, string | undefined> = process.env): SceneNames {
  return {
    startingSoon: env.EVEQ_SCENE_STARTING_SOON?.trim() || 'Starting Soon',
    main: env.EVEQ_SCENE_MAIN?.trim() || 'Main',
    ending: env.EVEQ_SCENE_ENDING?.trim() || 'Ending',
    camera: env.EVEQ_SCENE_CAMERA?.trim() || 'Main',
    screen: env.EVEQ_SCENE_SCREEN?.trim() || 'Screen',
  };
}

async function obsAction(type: 'scene.switch' | 'stream.start' | 'stream.stop' | 'replay.save', payload?: Record<string, unknown>) {
  const obs = getAdapter('obs');
  await obs?.handleAction?.({ type, payload });
}

async function currentScene(): Promise<string> {
  const obs = getAdapter('obs') as { currentScene?: () => Promise<string> } | undefined;
  if (obs?.currentScene) return obs.currentScene();
  return '';
}

function countdownMs(env: Record<string, string | undefined>): number {
  const raw = Number(env.EVEQ_GO_LIVE_COUNTDOWN_SECONDS ?? '');
  if (Number.isFinite(raw) && raw >= 0) return Math.round(raw) * 1000;
  return 0;
}

/** Execute a queued Shortcut/control command through the OBS adapter. */
export async function executeControlCommand(
  command: QueuedCommand,
  options: {
    env?: Record<string, string | undefined>;
    sleep?: (ms: number) => Promise<void>;
    announce?: () => Promise<void>;
  } = {},
): Promise<ControlResult> {
  const env = options.env ?? process.env;
  const scenes = readSceneNames(env);
  const sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));

  try {
    if (command.action === 'go-live') {
      await obsAction('scene.switch', { scene: scenes.startingSoon });
      await obsAction('stream.start');
      await options.announce?.();
      const wait = countdownMs(env);
      if (wait > 0) await sleep(wait);
      await obsAction('scene.switch', { scene: scenes.main });
      return { ok: true, state: 'live', scene: (await currentScene()) || scenes.main };
    }
    if (command.action === 'stop') {
      await obsAction('stream.stop');
      if (scenes.ending) await obsAction('scene.switch', { scene: scenes.ending });
      return { ok: true, state: 'ended', scene: (await currentScene()) || scenes.ending };
    }
    if (command.action === 'save-replay') {
      await obsAction('replay.save');
      return { ok: true, state: 'live', scene: await currentScene() };
    }
    const fallback = command.action === 'switch-scene' ? scenes.screen : scenes.camera;
    const scene = command.scene || fallback;
    await obsAction('scene.switch', { scene });
    return { ok: true, state: 'live', scene: (await currentScene()) || scene };
  } catch (err) {
    safeLog('Control command failed.', { error: err instanceof Error ? err.message : 'unknown' });
    return { ok: false, state: 'idle', scene: await currentScene() };
  }
}
