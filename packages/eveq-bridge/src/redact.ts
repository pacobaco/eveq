const SECRET_KEYS = /secret|password|token|authorization|key/i;

/** Strip secret-looking fields before anything is logged. */
export function redactSecrets(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactSecrets);
  if (!value || typeof value !== 'object') return value;
  const out: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    out[key] = SECRET_KEYS.test(key) ? '[redacted]' : redactSecrets(entry);
  }
  return out;
}

export function safeLog(message: string, extra?: unknown): void {
  if (extra === undefined) {
    console.info(message);
    return;
  }
  console.info(message, redactSecrets(extra));
}
