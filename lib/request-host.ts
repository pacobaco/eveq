import { headers } from 'next/headers';
import { twitchParents, type LiveConfig } from 'eveq/server';

/** Host of the current request, used for Twitch parent= values. */
export async function currentRequestHost(): Promise<string> {
  const headerList = await headers();
  const raw = headerList.get('x-forwarded-host') || headerList.get('host') || '';
  return raw.split(',')[0]?.trim().split(':')[0] || '';
}

export async function currentTwitchParents(config: LiveConfig): Promise<string[]> {
  return twitchParents(config, await currentRequestHost());
}
