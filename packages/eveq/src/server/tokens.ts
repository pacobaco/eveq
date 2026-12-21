import { timingSafeEqual } from 'node:crypto';

/** Constant-time compare for bearer secrets. Empty values never match. */
export function tokensMatch(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length || left.length === 0) return false;
  return timingSafeEqual(left, right);
}
