import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EmbedResize, LiveCountdown, LivePlayer } from 'eveq/components';
import { readBrand } from 'eveq/brand';
import {
  isLiveSessionsEnabled,
  isSessionLive,
  nextSessionStart,
  readLiveConfig,
  resolveLiveEmbed,
} from 'eveq/server';
import { currentTwitchParents } from '@/lib/request-host';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Embed player',
  robots: { index: false, follow: false },
};

export default async function EmbedPlayerPage() {
  if (!isLiveSessionsEnabled()) notFound();
  const brand = readBrand();
  const config = readLiveConfig();
  const now = new Date();
  const live = isSessionLive(config, now);
  const parents = await currentTwitchParents(config);
  const embed = live ? await resolveLiveEmbed(config, { videoId: config.youtubeVideoId, parents }) : null;
  const nextStart = nextSessionStart(config, now);

  return (
    <main className="p-4">
      <EmbedResize />
      {live && embed ? (
        <LivePlayer src={embed.src} title={`${brand.name} live session`} kind={embed.kind} poster={embed.poster} />
      ) : live ? (
        <p className="text-eveq-muted">The live player is not configured yet.</p>
      ) : (
        <LiveCountdown
          targetIso={nextStart.toISOString()}
          nowIso={now.toISOString()}
          labels={{ countdown: 'Starts in', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' }}
        />
      )}
    </main>
  );
}
