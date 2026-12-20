type Env = Record<string, string | undefined>;

function trim(env: Env, key: string): string {
  return String(env[key] ?? '').trim();
}

function normalizeOrigin(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    return url.origin;
  } catch {
    return '';
  }
}

/** Origins allowed to iframe embed routes or call the public JSON API. Empty means same-origin only. */
export function embedAllowedOrigins(env: Env = process.env as Env): string[] {
  const raw = trim(env, 'LIVE_EMBED_ALLOWED_ORIGINS');
  if (!raw) return [];
  const seen = new Set<string>();
  for (const part of raw.split(/[,\s]+/)) {
    const origin = normalizeOrigin(part);
    if (origin) seen.add(origin);
  }
  return [...seen];
}

export function requestOrigin(req: Request): string {
  const origin = req.headers.get('origin')?.trim() || '';
  if (origin) return origin;
  const referer = req.headers.get('referer')?.trim() || '';
  if (!referer) return '';
  try {
    return new URL(referer).origin;
  } catch {
    return '';
  }
}

export function selfOrigin(req: Request): string {
  try {
    return new URL(req.url).origin;
  } catch {
    return '';
  }
}

export function originAllowed(origin: string, req: Request, env: Env = process.env as Env): boolean {
  if (!origin) return true;
  const self = selfOrigin(req);
  if (self && origin === self) return true;
  return embedAllowedOrigins(env).includes(origin);
}

export function corsHeaders(req: Request, env: Env = process.env as Env): HeadersInit {
  const origin = req.headers.get('origin')?.trim() || '';
  if (!origin || !originAllowed(origin, req, env)) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

export function frameAncestorsCsp(env: Env = process.env as Env): string {
  const extras = embedAllowedOrigins(env);
  return ["'self'", ...extras].join(' ');
}

export function twitchParentHosts(env: Env = process.env as Env, extraHost?: string): string[] {
  const hosts = new Set<string>(['localhost']);
  const add = (raw: string) => {
    const origin = normalizeOrigin(raw);
    if (!origin) return;
    try {
      hosts.add(new URL(origin).hostname);
    } catch {
      /* ignore */
    }
  };
  add(trim(env, 'LIVE_BRAND_URL') || trim(env, 'NEXT_PUBLIC_SITE_URL') || 'https://www.johnnybabylon.com');
  add(trim(env, 'LIVE_APP_URL'));
  if (extraHost) hosts.add(extraHost);
  for (const origin of embedAllowedOrigins(env)) add(origin);
  const extra = trim(env, 'LIVE_TWITCH_PARENTS');
  if (extra) {
    for (const part of extra.split(/[,\s]+/)) {
      const host = part.replace(/^https?:\/\//, '').split('/')[0]?.trim();
      if (host) hosts.add(host);
    }
  }
  return [...hosts];
}
