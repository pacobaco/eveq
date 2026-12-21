type Env = Record<string, string | undefined>;

export type LiveSceneNames = {
  startingSoon: string;
  main: string;
  ending: string;
  camera: string;
  screen: string;
};

export const SWITCH_TARGETS = ['camera', 'screen'] as const;
export type SwitchTarget = (typeof SWITCH_TARGETS)[number];

function trim(env: Env, key: string): string {
  return String(env[key] ?? '').trim();
}

/** OBS scene names used by remote control. Missing values keep the documented defaults. */
export function liveSceneNames(env: Env = process.env as Env): LiveSceneNames {
  return {
    startingSoon: trim(env, 'EVEQ_SCENE_STARTING_SOON') || 'Starting Soon',
    main: trim(env, 'EVEQ_SCENE_MAIN') || 'Main',
    ending: trim(env, 'EVEQ_SCENE_ENDING') || 'Ending',
    camera: trim(env, 'EVEQ_SCENE_CAMERA') || 'Main',
    screen: trim(env, 'EVEQ_SCENE_SCREEN') || 'Screen',
  };
}

export function goLiveCountdownSeconds(env: Env = process.env as Env): number {
  const raw = Number(env.EVEQ_GO_LIVE_COUNTDOWN_SECONDS ?? '');
  if (Number.isFinite(raw) && raw >= 0) return Math.min(120, Math.round(raw));
  return 0;
}

export function isSwitchTarget(value: string): value is SwitchTarget {
  return (SWITCH_TARGETS as readonly string[]).includes(value);
}

/** Resolve a switch-camera / switch-scene body to an OBS scene name. */
export function resolveSwitchScene(
  body: Record<string, unknown> | null | undefined,
  env: Env = process.env as Env,
  fallback: SwitchTarget = 'camera',
): { target: SwitchTarget | 'custom'; scene: string } {
  const scenes = liveSceneNames(env);
  const targetRaw = typeof body?.target === 'string' ? body.target.trim().toLowerCase() : '';
  if (targetRaw === 'screen') return { target: 'screen', scene: scenes.screen };
  if (targetRaw === 'camera') return { target: 'camera', scene: scenes.camera };
  const custom = typeof body?.scene === 'string' ? body.scene.trim() : '';
  if (custom) return { target: 'custom', scene: custom };
  if (fallback === 'screen') return { target: 'screen', scene: scenes.screen };
  return { target: 'camera', scene: scenes.camera };
}
