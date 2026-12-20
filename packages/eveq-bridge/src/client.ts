import { safeLog } from './redact';
import type { BridgeEvent } from './types';

export type EveqClientOptions = {
  baseUrl: string;
  secret: string;
  fetchImpl?: typeof fetch;
};

/** Talk to the eveq app only through its authenticated bridge API. Never posts to social platforms. */
export async function postBridgeEvent(options: EveqClientOptions, event: BridgeEvent): Promise<boolean> {
  if (!options.baseUrl || !options.secret) return false;
  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(`${options.baseUrl.replace(/\/$/, '')}/api/live/bridge`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${options.secret}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(event),
    });
    return response.ok;
  } catch (err) {
    safeLog('eveq bridge API request failed.', { error: err instanceof Error ? err.message : 'unknown' });
    return false;
  }
}
