import { timingSafeEqual } from 'node:crypto';

/** Constant-time compare. Empty values never match. */
export function tokensMatch(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length || left.length === 0) return false;
  return timingSafeEqual(left, right);
}

export function bearerToken(header: string | null | undefined): string {
  if (!header?.startsWith('Bearer ')) return '';
  return header.slice('Bearer '.length).trim();
}

/** Local HTTP adapter auth. Missing secret keeps the endpoint closed. */
export function localAuthorized(header: string | null | undefined, expected: string): boolean {
  if (!expected) return false;
  return tokensMatch(bearerToken(header), expected);
}
