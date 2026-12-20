type Env = Record<string, string | undefined>;

const ORIGIN_RE = /^https?:\/\/[a-z0-9.-]+(?::\d+)?$/i;

function trim(env: Env, key: string): string {
  return String(env[key] ?? '').trim();
}

/** Parse EVEQ_EMBED_ALLOWED_ORIGINS. Invalid entries are dropped. Empty means same-origin only. */
export function embedAllowedOrigins(env: Env = process.env as Env): string[] {
  const raw = trim(env, 'EVEQ_EMBED_ALLOWED_ORIGINS');
  if (!raw) return [];
  const seen = new Set<string>();
  const origins: string[] = [];
  for (const part of raw.split(',')) {
    const value = part.trim().replace(/\/$/, '');
    if (!ORIGIN_RE.test(value) || seen.has(value)) continue;
    seen.add(value);
    origins.push(value);
  }
  return origins;
}

export function frameAncestorsValue(env: Env = process.env as Env): string {
  const extra = embedAllowedOrigins(env);
  return extra.length ? `'self' ${extra.join(' ')}` : `'self'`;
}

export function originAllowed(origin: string | null, requestOrigin: string, env: Env = process.env as Env): boolean {
  if (!origin) return false;
  if (origin === requestOrigin) return true;
  return embedAllowedOrigins(env).includes(origin);
}

export function corsHeaders(origin: string | null, requestOrigin: string, env: Env = process.env as Env): HeadersInit {
  if (!originAllowed(origin, requestOrigin, env) || !origin) {
    return { Vary: 'Origin' };
  }
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}
