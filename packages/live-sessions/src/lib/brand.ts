export type LiveTheme = {
  bg: string;
  panel: string;
  panel2: string;
  ink: string;
  muted: string;
  gold: string;
  amber: string;
  red: string;
  displayFont: string;
  bodyFont: string;
};

export type LiveBrand = {
  name: string;
  url: string;
  themeName: string;
  theme: LiveTheme;
  lessonBookingUrl: string;
  studioVaultUrl: string;
};

type Env = Record<string, string | undefined>;

const JOHNNY_BABYLON_THEME: LiveTheme = {
  bg: '#070614',
  panel: '#141226',
  panel2: '#1c1833',
  ink: '#f6f1e6',
  muted: '#d2c6b6',
  gold: '#e4c98a',
  amber: '#8a5a34',
  red: '#7a2432',
  displayFont: 'Cinzel',
  bodyFont: 'Source Sans 3',
};

const THEMES: Record<string, LiveTheme> = {
  'johnny-babylon': JOHNNY_BABYLON_THEME,
  gold: JOHNNY_BABYLON_THEME,
};

const DEFAULT_BRAND_URL = 'https://www.johnnybabylon.com';

function trim(env: Env, key: string): string {
  return String(env[key] ?? '').trim();
}

function httpsOrHttpUrl(raw: string): string {
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    if (url.hostname.endsWith('vercel.app')) return '';
    return url.origin + (url.pathname === '/' ? '' : url.pathname.replace(/\/$/, ''));
  } catch {
    return '';
  }
}

function parseTheme(raw: string): { name: string; theme: LiveTheme } {
  if (!raw) return { name: 'johnny-babylon', theme: JOHNNY_BABYLON_THEME };
  const preset = THEMES[raw.toLowerCase()];
  if (preset) return { name: raw.toLowerCase(), theme: preset };
  try {
    const parsed = JSON.parse(raw) as Partial<LiveTheme>;
    if (parsed && typeof parsed === 'object') {
      return {
        name: 'custom',
        theme: {
          bg: String(parsed.bg || JOHNNY_BABYLON_THEME.bg),
          panel: String(parsed.panel || JOHNNY_BABYLON_THEME.panel),
          panel2: String(parsed.panel2 || JOHNNY_BABYLON_THEME.panel2),
          ink: String(parsed.ink || JOHNNY_BABYLON_THEME.ink),
          muted: String(parsed.muted || JOHNNY_BABYLON_THEME.muted),
          gold: String(parsed.gold || JOHNNY_BABYLON_THEME.gold),
          amber: String(parsed.amber || JOHNNY_BABYLON_THEME.amber),
          red: String(parsed.red || JOHNNY_BABYLON_THEME.red),
          displayFont: String(parsed.displayFont || JOHNNY_BABYLON_THEME.displayFont),
          bodyFont: String(parsed.bodyFont || JOHNNY_BABYLON_THEME.bodyFont),
        },
      };
    }
  } catch {
    /* fall through to the default theme */
  }
  return { name: 'johnny-babylon', theme: JOHNNY_BABYLON_THEME };
}

function brandUrl(env: Env): string {
  return (
    httpsOrHttpUrl(trim(env, 'LIVE_BRAND_URL')) ||
    httpsOrHttpUrl(trim(env, 'NEXT_PUBLIC_SITE_URL')) ||
    DEFAULT_BRAND_URL
  );
}

function joinBrand(base: string, path: string): string {
  try {
    return new URL(path, `${base.replace(/\/$/, '')}/`).toString();
  } catch {
    return `${base}${path}`;
  }
}

/** Artist name, public site URL, colors, fonts, and outbound lesson links. */
export function readLiveBrand(env: Env = process.env as Env): LiveBrand {
  const url = brandUrl(env);
  const theme = parseTheme(trim(env, 'LIVE_THEME'));
  return {
    name: trim(env, 'LIVE_BRAND_NAME') || 'Johnny Babylon',
    url,
    themeName: theme.name,
    theme: theme.theme,
    lessonBookingUrl: httpsOrHttpUrl(trim(env, 'LIVE_LESSON_BOOKING_URL')) || joinBrand(url, '/lessons'),
    studioVaultUrl: httpsOrHttpUrl(trim(env, 'LIVE_STUDIO_VAULT_URL')) || joinBrand(url, '/studio'),
  };
}

export function brandCssVars(brand: LiveBrand): Record<string, string> {
  const { theme } = brand;
  return {
    '--live-bg': theme.bg,
    '--live-panel': theme.panel,
    '--live-panel-2': theme.panel2,
    '--live-ink': theme.ink,
    '--live-muted': theme.muted,
    '--live-gold': theme.gold,
    '--live-amber': theme.amber,
    '--live-red': theme.red,
    '--font-display': `"${theme.displayFont}", Georgia, serif`,
    '--font-body': `"${theme.bodyFont}", ui-sans-serif, system-ui, sans-serif`,
    '--font-overlay': `"${theme.displayFont}", Georgia, serif`,
  };
}
