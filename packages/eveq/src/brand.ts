export type EveqThemeId = 'eveq' | 'johnny-babylon';

export type EveqTheme = {
  id: EveqThemeId;
  bg: string;
  panel: string;
  panel2: string;
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  accent3: string;
  displayFont: 'cinzel' | 'serif';
};

export type EveqBrand = {
  name: string;
  url: string;
  title: string;
  description: string;
  lessonBookingUrl: string;
  studioVaultUrl: string;
  theme: EveqTheme;
};

type Env = Record<string, string | undefined>;

export const EVEQ_THEME: EveqTheme = {
  id: 'eveq',
  bg: '#0b0d12',
  panel: '#141820',
  panel2: '#1b212c',
  ink: '#f3f5f8',
  muted: '#b7c0cc',
  accent: '#7dd3c7',
  accent2: '#3d6f78',
  accent3: '#1f3d48',
  displayFont: 'serif',
};

/** Example artist theme: gold on indigo, Cinzel display type. */
export const JOHNNY_BABYLON_THEME: EveqTheme = {
  id: 'johnny-babylon',
  bg: '#070614',
  panel: '#141226',
  panel2: '#1c1833',
  ink: '#f6f1e6',
  muted: '#d2c6b6',
  accent: '#e4c98a',
  accent2: '#8a5a34',
  accent3: '#7a2432',
  displayFont: 'cinzel',
};

export const JOHNNY_BABYLON_BRAND: Omit<EveqBrand, 'theme'> & { theme: EveqThemeId } = {
  name: 'Johnny Babylon',
  url: 'https://www.johnnybabylon.com',
  title: 'Johnny Babylon live',
  description: 'Daily live guitar session, Discord chat, archive, lessons, and OBS overlays.',
  lessonBookingUrl: 'https://www.johnnybabylon.com/lessons',
  studioVaultUrl: 'https://www.johnnybabylon.com/studio',
  theme: 'johnny-babylon',
};

function trim(env: Env, key: string): string {
  return String(env[key] ?? '').trim();
}

function isBlockedHost(hostname: string): boolean {
  return hostname === 'vercel.app' || hostname.endsWith('.vercel.app');
}

function parsePublicUrl(raw: string): string {
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    if (isBlockedHost(url.hostname)) return '';
    return url.origin;
  } catch {
    return '';
  }
}

function httpsOrHttpUrl(raw: string): string {
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    if (isBlockedHost(url.hostname)) return '';
    return url.toString();
  } catch {
    return '';
  }
}

export function resolveTheme(id: string): EveqTheme {
  return id.trim().toLowerCase() === 'johnny-babylon' ? JOHNNY_BABYLON_THEME : EVEQ_THEME;
}

/**
 * Public origin used in copy, Twitch parent, and metadata.
 * Prefers EVEQ_BRAND_URL, then NEXT_PUBLIC_SITE_URL. Hosted preview domains are ignored.
 */
export function publicSiteUrl(env: Env = process.env as Env): string {
  return parsePublicUrl(trim(env, 'EVEQ_BRAND_URL')) || parsePublicUrl(trim(env, 'NEXT_PUBLIC_SITE_URL')) || 'http://localhost:3000';
}

export function publicSiteHost(env: Env = process.env as Env): string {
  try {
    return new URL(publicSiteUrl(env)).hostname;
  } catch {
    return 'localhost';
  }
}

/** Brand isolation: name, URL, outbound lesson/studio links, and theme all come from env. */
/** Read brand name, URL, outbound links, and theme from env. */
export function readBrand(env: Env = process.env as Env): EveqBrand {
  const theme = resolveTheme(trim(env, 'EVEQ_THEME') || 'eveq');
  const name = trim(env, 'EVEQ_BRAND_NAME') || 'eveq';
  const url = publicSiteUrl(env);
  return {
    name,
    url,
    title: trim(env, 'EVEQ_BRAND_TITLE') || `${name} live`,
    description:
      trim(env, 'EVEQ_BRAND_DESCRIPTION') ||
      `${name} live sessions: player, chat, archive, lessons, and overlays.`,
    lessonBookingUrl: httpsOrHttpUrl(trim(env, 'EVEQ_LESSON_BOOKING_URL')),
    studioVaultUrl: httpsOrHttpUrl(trim(env, 'EVEQ_STUDIO_VAULT_URL')),
    theme,
  };
}

export function brandCssVars(theme: EveqTheme): Record<string, string> {
  return {
    '--eveq-bg': theme.bg,
    '--eveq-panel': theme.panel,
    '--eveq-panel-2': theme.panel2,
    '--eveq-ink': theme.ink,
    '--eveq-muted': theme.muted,
    '--eveq-accent': theme.accent,
    '--eveq-accent-2': theme.accent2,
    '--eveq-accent-3': theme.accent3,
  };
}
