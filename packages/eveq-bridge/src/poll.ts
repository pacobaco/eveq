import { executeControlCommand, type QueuedCommand } from './control';
import { safeLog } from './redact';

type PollOptions = {
  baseUrl: string;
  secret: string;
  fetchImpl?: typeof fetch;
  announce?: () => Promise<void>;
};

async function postJson(url: string, secret: string, body: unknown, fetchImpl: typeof fetch) {
  return fetchImpl(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${secret}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** Keep an outbound authenticated long-poll to the eveq app. No inbound port is required. */
export async function pollControlLoop(options: PollOptions, signal?: AbortSignal): Promise<void> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const root = options.baseUrl.replace(/\/$/, '');
  while (!signal?.aborted) {
    try {
      const response = await fetchImpl(`${root}/api/live/bridge/commands`, {
        headers: { authorization: `Bearer ${options.secret}` },
      });
      if (!response.ok) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        continue;
      }
      const payload = (await response.json()) as { command?: QueuedCommand | null };
      if (!payload.command) continue;
      const result = await executeControlCommand(payload.command, { announce: options.announce });
      await postJson(`${root}/api/live/bridge/commands`, options.secret, { commandId: payload.command.id, ...result }, fetchImpl);
    } catch (err) {
      safeLog('Bridge poll failed.', { error: err instanceof Error ? err.message : 'unknown' });
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}
