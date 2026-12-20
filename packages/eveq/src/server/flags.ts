import { tokensMatch } from './tokens';

const ENABLED = new Set(['1', 'true', 'yes', 'on']);
const DISABLED = new Set(['0', 'false', 'no', 'off']);

type Env = Record<string, string | undefined>;

/** Daily live sessions. Off unless LIVE_SESSIONS_ENABLED is explicitly on. */
export function isLiveSessionsEnabled(env: Env = process.env as Env): boolean {
  return ENABLED.has(String(env.LIVE_SESSIONS_ENABLED ?? '').trim().toLowerCase());
}

/**
 * "powered by eveq" badge on overlays and the site footer.
 * On unless EVEQ_POWERED_BY_BADGE is explicitly off.
 */
export function isPoweredByBadgeEnabled(env: Env = process.env as Env): boolean {
  const raw = String(env.EVEQ_POWERED_BY_BADGE ?? '').trim().toLowerCase();
  if (!raw) return true;
  return !DISABLED.has(raw);
}

export function liveArchiveSecret(env: Env = process.env as Env): string {
  return env.LIVE_ARCHIVE_SECRET?.trim() || env.CRON_SECRET?.trim() || '';
}

export function archiveAuthorized(header: string | null, expected: string): boolean {
  if (!expected) return false;
  const presented = header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  return tokensMatch(presented, expected);
}

/** Admin page and going-live trigger. Falls back to the archive/cron secret. */
export function liveAdminSecret(env: Env = process.env as Env): string {
  return env.LIVE_ADMIN_SECRET?.trim() || liveArchiveSecret(env);
}

/** Overlay update endpoint. Falls back to the admin secret. */
export function liveOverlaySecret(env: Env = process.env as Env): string {
  return env.LIVE_OVERLAY_SECRET?.trim() || liveAdminSecret(env);
}

/** Local hardware bridge. Empty keeps /api/live/bridge closed. */
export function liveBridgeSecret(env: Env = process.env as Env): string {
  return env.EVEQ_BRIDGE_SECRET?.trim() || '';
}

/** Apple Shortcuts / remote control. Empty keeps /api/control/* closed. */
export function liveControlToken(env: Env = process.env as Env): string {
  return env.EVEQ_CONTROL_TOKEN?.trim() || '';
}

/** Short pairing code for the computer helper. Empty keeps /api/live/bridge/pair closed. */
export function livePairingCode(env: Env = process.env as Env): string {
  return env.EVEQ_PAIRING_CODE?.trim() || '';
}

export function secretAuthorized(header: string | null, expected: string): boolean {
  return archiveAuthorized(header, expected);
}

export function presentedSecret(header: string | null, cookie?: string | null, bodySecret?: string | null): string {
  if (header?.startsWith('Bearer ')) return header.slice('Bearer '.length).trim();
  if (cookie?.trim()) return cookie.trim();
  return String(bodySecret ?? '').trim();
}

export function secretMatches(presented: string, expected: string): boolean {
  if (!expected || !presented) return false;
  return tokensMatch(presented, expected);
}
