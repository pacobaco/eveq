import { LIVE_PLATFORMS, readLiveConfig, streamConfigured, type LivePlatform } from './config';
import { liveSceneNames } from './scenes';

const ENABLED = new Set(['1', 'true', 'yes', 'on']);

function liveEnabled(env: Env): boolean {
  return ENABLED.has(String(env.LIVE_SESSIONS_ENABLED ?? '').trim().toLowerCase());
}

function controlToken(env: Env): string {
  return String(env.EVEQ_CONTROL_TOKEN ?? '').trim();
}

function bridgeSecret(env: Env): string {
  return String(env.EVEQ_BRIDGE_SECRET ?? '').trim();
}

function pairingCode(env: Env): string {
  return String(env.EVEQ_PAIRING_CODE ?? '').trim();
}

type Env = Record<string, string | undefined>;

export type SetupDraft = {
  platform: LivePlatform;
  youtubeChannelId: string;
  twitchChannel: string;
  kickChannel: string;
  owncastUrl: string;
  hlsUrl: string;
  discordInviteUrl: string;
  brandUrl: string;
  screenScene: string;
  cameraScene: string;
  countdownSeconds: string;
  liveEnabled: boolean;
  controlToken: string;
  bridgeSecret: string;
  pairingCode: string;
};

export type SetupStatus = {
  locked: boolean;
  liveEnabled: boolean;
  streamConfigured: boolean;
  discordInviteSet: boolean;
  controlTokenSet: boolean;
  bridgeSecretSet: boolean;
  pairingCodeSet: boolean;
  platform: LivePlatform;
  screenScene: string;
  cameraScene: string;
};

const SECRET_KEYS = ['EVEQ_CONTROL_TOKEN', 'EVEQ_BRIDGE_SECRET', 'EVEQ_PAIRING_CODE'] as const;

function trim(value: unknown): string {
  return String(value ?? '').trim();
}

function parsePlatform(raw: string): LivePlatform {
  const value = raw.toLowerCase();
  return LIVE_PLATFORMS.includes(value as LivePlatform) ? (value as LivePlatform) : 'youtube';
}

/** Setup locks after the host already has live sessions and a control token. */
export function isSetupLocked(env: Env = process.env as Env): boolean {
  if (['1', 'true', 'yes', 'on'].includes(trim(env.EVEQ_SETUP_LOCKED).toLowerCase())) return true;
  return liveEnabled(env) && Boolean(controlToken(env));
}

export function readSetupStatus(env: Env = process.env as Env): SetupStatus {
  const config = readLiveConfig(env);
  const scenes = liveSceneNames(env);
  return {
    locked: isSetupLocked(env),
    liveEnabled: liveEnabled(env),
    streamConfigured: streamConfigured(config),
    discordInviteSet: Boolean(config.discordInviteUrl),
    controlTokenSet: Boolean(controlToken(env)),
    bridgeSecretSet: Boolean(bridgeSecret(env)),
    pairingCodeSet: Boolean(pairingCode(env)),
    platform: config.platform,
    screenScene: scenes.screen,
    cameraScene: scenes.camera,
  };
}

export function emptySetupDraft(): SetupDraft {
  return {
    platform: 'youtube',
    youtubeChannelId: '',
    twitchChannel: '',
    kickChannel: '',
    owncastUrl: '',
    hlsUrl: '',
    discordInviteUrl: '',
    brandUrl: '',
    screenScene: 'Screen',
    cameraScene: 'Main',
    countdownSeconds: '10',
    liveEnabled: true,
    controlToken: '',
    bridgeSecret: '',
    pairingCode: '',
  };
}

export function normalizeSetupDraft(input: Partial<SetupDraft> | Record<string, unknown> | null | undefined): SetupDraft {
  const base = emptySetupDraft();
  if (!input || typeof input !== 'object') return base;
  const row = input as Record<string, unknown>;
  return {
    platform: parsePlatform(trim(row.platform) || base.platform),
    youtubeChannelId: trim(row.youtubeChannelId),
    twitchChannel: trim(row.twitchChannel),
    kickChannel: trim(row.kickChannel),
    owncastUrl: trim(row.owncastUrl),
    hlsUrl: trim(row.hlsUrl),
    discordInviteUrl: trim(row.discordInviteUrl),
    brandUrl: trim(row.brandUrl),
    screenScene: trim(row.screenScene) || base.screenScene,
    cameraScene: trim(row.cameraScene) || base.cameraScene,
    countdownSeconds: trim(row.countdownSeconds) || base.countdownSeconds,
    liveEnabled: row.liveEnabled !== false,
    controlToken: trim(row.controlToken),
    bridgeSecret: trim(row.bridgeSecret),
    pairingCode: trim(row.pairingCode),
  };
}

function envLine(key: string, value: string, redact: boolean): string {
  if (!value) return `# ${key}=`;
  if (redact && (SECRET_KEYS as readonly string[]).includes(key)) return `${key}=********`;
  return `${key}=${value}`;
}

/** Copy-ready host env. Secret values are omitted from the redacted view. */
export function buildEnvSnippet(draft: SetupDraft, options: { redact?: boolean } = {}): string {
  const redact = Boolean(options.redact);
  const lines = [
    '# eveq host env. Paste into the host dashboard or .env.local. Do not commit secrets.',
    envLine('LIVE_SESSIONS_ENABLED', draft.liveEnabled ? 'true' : '', redact),
    envLine('LIVE_STREAM_PLATFORM', draft.platform, redact),
  ];
  if (draft.platform === 'youtube') lines.push(envLine('LIVE_YOUTUBE_CHANNEL_ID', draft.youtubeChannelId, redact));
  if (draft.platform === 'twitch') lines.push(envLine('LIVE_TWITCH_CHANNEL', draft.twitchChannel, redact));
  if (draft.platform === 'kick') lines.push(envLine('LIVE_KICK_CHANNEL', draft.kickChannel, redact));
  if (draft.platform === 'owncast') lines.push(envLine('LIVE_OWNCAST_URL', draft.owncastUrl, redact));
  if (draft.platform === 'hls') lines.push(envLine('LIVE_HLS_URL', draft.hlsUrl, redact));
  lines.push(
    envLine('DISCORD_INVITE_URL', draft.discordInviteUrl, redact),
    envLine('EVEQ_BRAND_URL', draft.brandUrl, redact),
    envLine('EVEQ_SCENE_CAMERA', draft.cameraScene, redact),
    envLine('EVEQ_SCENE_SCREEN', draft.screenScene, redact),
    envLine('EVEQ_GO_LIVE_COUNTDOWN_SECONDS', draft.countdownSeconds, redact),
    envLine('EVEQ_CONTROL_TOKEN', draft.controlToken, redact),
    envLine('EVEQ_BRIDGE_SECRET', draft.bridgeSecret, redact),
    envLine('EVEQ_PAIRING_CODE', draft.pairingCode, redact),
  );
  return `${lines.join('\n')}\n`;
}

export function buildBridgeConfigFile(draft: SetupDraft, eveqBaseUrl: string): string {
  return `${JSON.stringify(
    {
      bindHost: '127.0.0.1',
      bindPort: 4455,
      eveqBaseUrl: eveqBaseUrl || 'http://127.0.0.1:3000',
      adapters: {
        obs: {
          url: 'ws://127.0.0.1:4455',
          screenScene: draft.screenScene || 'Screen',
        },
        midi: {
          mappingPath: './config/midi-mapping.example.json',
          port: '',
        },
      },
    },
    null,
    2,
  )}\n`;
}

export function validateSetupDraft(draft: SetupDraft): string[] {
  const errors: string[] = [];
  if (draft.platform === 'youtube' && draft.youtubeChannelId && !/^UC[\w-]{20,}$/.test(draft.youtubeChannelId)) {
    errors.push('YouTube channel id should look like a UC… id, not an @handle.');
  }
  if (draft.platform === 'owncast' && draft.owncastUrl && !/^https:\/\//i.test(draft.owncastUrl)) {
    errors.push('Owncast URL must be https.');
  }
  if (draft.platform === 'hls' && draft.hlsUrl && !/^https:\/\//i.test(draft.hlsUrl) && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(draft.hlsUrl)) {
    errors.push('HLS URL must be https, or http on localhost.');
  }
  if (draft.discordInviteUrl && !/^https:\/\/(discord\.gg|discord\.com)\//i.test(draft.discordInviteUrl)) {
    errors.push('Discord invite should be an https discord.gg or discord.com link.');
  }
  if (draft.brandUrl && !/^https:\/\//i.test(draft.brandUrl) && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(draft.brandUrl)) {
    errors.push('Brand URL must be https, or http on localhost.');
  }
  if (draft.controlToken && draft.controlToken.length < 16) errors.push('Control token should be at least 16 characters.');
  if (draft.bridgeSecret && draft.bridgeSecret.length < 16) errors.push('Bridge secret should be at least 16 characters.');
  if (draft.pairingCode && !/^[A-Z0-9-]{6,32}$/i.test(draft.pairingCode)) {
    errors.push('Pairing code should be 6–32 letters, numbers, or hyphens.');
  }
  return errors;
}

export function localConnectionTests(draft: SetupDraft): { id: string; ok: boolean; detail: string }[] {
  const channelOk =
    (draft.platform === 'youtube' && Boolean(draft.youtubeChannelId)) ||
    (draft.platform === 'twitch' && Boolean(draft.twitchChannel)) ||
    (draft.platform === 'kick' && Boolean(draft.kickChannel)) ||
    (draft.platform === 'owncast' && Boolean(draft.owncastUrl)) ||
    (draft.platform === 'hls' && Boolean(draft.hlsUrl));
  return [
    {
      id: 'platform',
      ok: channelOk,
      detail: channelOk ? `${draft.platform} target is filled in.` : `Add the ${draft.platform} channel or URL.`,
    },
    {
      id: 'discord',
      ok: !draft.discordInviteUrl || /^https:\/\/(discord\.gg|discord\.com)\//i.test(draft.discordInviteUrl),
      detail: draft.discordInviteUrl ? 'Discord invite format looks usable.' : 'Discord invite is optional.',
    },
    {
      id: 'screen',
      ok: Boolean(draft.screenScene),
      detail: draft.screenScene ? `Screen scene name is ${draft.screenScene}.` : 'Pick a Screen scene name.',
    },
    {
      id: 'secrets',
      ok: draft.controlToken.length >= 16 && draft.bridgeSecret.length >= 16 && draft.pairingCode.length >= 6,
      detail: 'Control token, bridge secret, and pairing code are generated in this browser and never stored by eveq.',
    },
  ];
}
