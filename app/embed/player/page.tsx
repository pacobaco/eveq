import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveCountdown } from "@/components/LiveCountdown";
import { LivePlayer } from "@/components/LivePlayer";
import { EmbedResize } from "@/components/EmbedResize";
import { readLiveBrand } from "@/lib/live/brand";
import { readLiveConfig, streamConfigured } from "@/lib/live/config";
import { liveEmbed } from "@/lib/live/embed";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { isSessionLive, nextSessionStart } from "@/lib/live/schedule";
import { lookupYoutubeVideoId } from "@/lib/live/youtube";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live player",
  robots: { index: false, follow: false },
};

export default async function EmbedPlayerPage() {
  if (!isLiveSessionsEnabled()) notFound();
  const brand = readLiveBrand();
  const config = readLiveConfig();
  const now = new Date();
  const live = isSessionLive(config, now);
  const nextStart = nextSessionStart(config, now);
  const liveVideoId = live ? (await lookupYoutubeVideoId(config, "live")) || config.youtubeVideoId : "";
  const embed = live ? liveEmbed(config, liveVideoId) : null;

  return (
    <main className="p-4">
      <EmbedResize />
      {live && embed ? (
        <LivePlayer src={embed.src} title={`${brand.name} live guitar session`} />
      ) : live ? (
        <p className="text-babylon-muted">The live player is not configured yet.</p>
      ) : (
        <LiveCountdown
          targetIso={nextStart.toISOString()}
          nowIso={now.toISOString()}
          labels={{ countdown: "Starts in", hours: "Hours", minutes: "Minutes", seconds: "Seconds" }}
        />
      )}
      {!streamConfigured(config) && !live ? (
        <p className="mt-3 text-sm text-babylon-muted">The live player is not configured yet.</p>
      ) : null}
    </main>
  );
}
