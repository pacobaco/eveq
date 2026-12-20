import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LiveChat } from "@/components/LiveChat";
import { LiveCountdown } from "@/components/LiveCountdown";
import { LivePlayer } from "@/components/LivePlayer";
import { readLiveBrand } from "@/lib/live/brand";
import { discordChatConfigured, discordJoinUrl, readLiveConfig, streamConfigured } from "@/lib/live/config";
import { liveEmbed } from "@/lib/live/embed";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { isSessionLive, nextSessionStart, todayWindow } from "@/lib/live/schedule";
import { latestLiveSession } from "@/lib/live/store";
import { lookupYoutubeVideoId } from "@/lib/live/youtube";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const brand = readLiveBrand();
  if (!isLiveSessionsEnabled()) return { title: "Not found", robots: { index: false, follow: false } };
  return {
    title: "Live",
    description: `Daily live guitar session with ${brand.name}, Discord chat, and a saved archive of each night.`,
  };
}

export default async function LivePage() {
  if (!isLiveSessionsEnabled()) notFound();

  const brand = readLiveBrand();
  const config = readLiveConfig();
  const now = new Date();
  const live = isSessionLive(config, now);
  const window = todayWindow(config, now);
  const nextStart = nextSessionStart(config, now);
  const recent = await latestLiveSession().catch(() => null);
  const liveVideoId = live ? (await lookupYoutubeVideoId(config, "live")) || config.youtubeVideoId : "";
  const embed = live ? liveEmbed(config, liveVideoId) : null;
  const joinUrl = discordJoinUrl(config);
  const chatOn = discordChatConfigured(config);
  const schedule = `${config.sessionTime} ${config.timeZone}`;

  return (
    <main className="mx-auto w-[min(1180px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-babylon-gold">Daily Live Session</p>
      <h1 className="mt-4 font-serif text-6xl tracking-[-.06em]">{brand.name}, live on guitar.</h1>
      <p className="mt-5 max-w-3xl text-lg text-babylon-muted">
        A daily streaming session from OBS. Watch here, talk in Discord, and come back later for the replay and the saved chat.
      </p>
      <p className="mt-3 text-sm text-babylon-muted">{`Every day at ${schedule}`}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="panel p-6">
          {live ? (
            <>
              <p className="font-mono text-xs uppercase tracking-[.22em] text-babylon-gold">Live now</p>
              <h2 className="mt-3 text-3xl font-bold">Tonight&apos;s session</h2>
              {embed ? (
                <div className="mt-5">
                  <LivePlayer src={embed.src} title={`${brand.name} live guitar session`} />
                  <p className="mt-3 text-sm text-babylon-muted">
                    <a href={embed.watchUrl} className="underline outline-offset-2 hover:text-babylon-ink" rel="noreferrer" target="_blank">
                      Watch on the streaming platform ↗
                    </a>
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-babylon-muted">The live player is not configured yet. The countdown and archive still work once a stream id is set.</p>
              )}
            </>
          ) : (
            <>
              <p className="font-mono text-xs uppercase tracking-[.22em] text-babylon-gold">Next session</p>
              <h2 className="mt-3 text-3xl font-bold">The next daily session</h2>
              <div className="mt-5">
                <LiveCountdown
                  targetIso={nextStart.toISOString()}
                  nowIso={now.toISOString()}
                  labels={{
                    countdown: "Starts in",
                    hours: "Hours",
                    minutes: "Minutes",
                    seconds: "Seconds",
                  }}
                />
              </div>
              {recent ? (
                <div className="mt-8 rounded-3xl border border-white/10 p-5">
                  <p className="font-mono text-xs uppercase tracking-[.22em] text-babylon-gold">Most recent session</p>
                  <h3 className="mt-2 text-2xl font-bold">{recent.title}</h3>
                  <p className="mt-2 text-babylon-muted">
                    {recent.durationMinutes ? `${recent.durationMinutes} minutes` : "Duration not recorded"}
                  </p>
                  <Link href={`/live/archive/${recent.id}`} className="mt-4 inline-block rounded-full border border-babylon-gold/60 px-5 py-3 font-bold hover:border-babylon-gold">
                    Watch the replay
                  </Link>
                </div>
              ) : (
                <p className="mt-6 text-babylon-muted">No archived session yet. The first replay lands here after the nightly save.</p>
              )}
            </>
          )}
          {!streamConfigured(config) && !live ? (
            <p className="mt-4 text-sm text-babylon-muted">The live player is not configured yet. The countdown and archive still work once a stream id is set.</p>
          ) : null}
        </section>

        <aside className="grid gap-6">
          {chatOn ? (
            <LiveChat
              sessionId={window.id}
              labels={{
                title: "Live chat",
                empty: "No messages yet.",
                unavailable: "A read-only chat view appears here when the Discord bot is connected.",
                readonly: "Read-only view. Join Discord to talk.",
              }}
            />
          ) : (
            <section className="panel p-6">
              <h2 className="text-2xl font-bold">Session chat</h2>
              <p className="mt-3 text-babylon-muted">Chat lives on Discord. This site does not open a signup for the live session.</p>
              {joinUrl ? (
                <a href={joinUrl} className="mt-5 inline-block rounded-full bg-gradient-to-r from-babylon-amber to-babylon-red px-5 py-3 font-bold shadow-glow" rel="noreferrer" target="_blank">
                  Join the Discord chat ↗
                </a>
              ) : (
                <p className="mt-4 text-sm text-babylon-muted">The Discord invite is not set yet.</p>
              )}
            </section>
          )}
          {chatOn && joinUrl ? (
            <a href={joinUrl} className="inline-block w-fit self-start rounded-full bg-gradient-to-r from-babylon-amber to-babylon-red px-5 py-3 text-center font-bold shadow-glow" rel="noreferrer" target="_blank">
              Join the Discord chat ↗
            </a>
          ) : null}
          {config.tipUrl ? (
            <a href={config.tipUrl} className="inline-block w-fit self-start rounded-full border border-babylon-gold/60 px-5 py-3 text-center font-bold hover:border-babylon-gold" rel="noreferrer" target="_blank">
              Leave a tip ↗
            </a>
          ) : null}
          <Link href="/live/lessons" className="text-sm underline outline-offset-2 hover:text-babylon-ink">
            Lessons from the stream
          </Link>
          <Link href="/live/archive" className="text-sm underline outline-offset-2 hover:text-babylon-ink">
            Browse past sessions
          </Link>
        </aside>
      </div>
    </main>
  );
}
