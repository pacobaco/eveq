import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LiveChat } from "@/components/LiveChat";
import { LivePlayer } from "@/components/LivePlayer";
import { readLiveBrand } from "@/lib/live/brand";
import { discordJoinUrl, readLiveConfig } from "@/lib/live/config";
import { replayEmbed } from "@/lib/live/embed";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { sessionSetList } from "@/lib/live/setlist";
import { getLiveSession } from "@/lib/live/store";

export const dynamic = "force-dynamic";

type Params = { id: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const brand = readLiveBrand();
  if (!isLiveSessionsEnabled()) return { title: "Not found", robots: { index: false, follow: false } };
  const { id } = await params;
  const session = await getLiveSession(id).catch(() => null);
  return {
    title: session?.title || "Live archive",
    description: `Replay and saved Discord chat from a ${brand.name} daily live guitar session.`,
  };
}

export default async function LiveArchiveDetailPage({ params }: { params: Promise<Params> }) {
  if (!isLiveSessionsEnabled()) notFound();
  const { id } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(id)) notFound();
  const session = await getLiveSession(id).catch(() => null);
  if (!session) notFound();

  const brand = readLiveBrand();
  const config = readLiveConfig();
  const embed = replayEmbed(config, session.vodUrl, session.videoId);
  const joinUrl = discordJoinUrl(config, session.discordThreadId);
  const setList = sessionSetList(session);

  return (
    <main className="mx-auto w-[min(1180px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-babylon-gold">Session Archive</p>
      <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">{session.title}</h1>
      <p className="mt-4 text-babylon-muted">
        {session.date}
        {" · "}
        {session.durationMinutes ? `${session.durationMinutes} minutes` : "Duration not recorded"}
      </p>
      <Link href="/live/archive" className="mt-4 inline-block text-sm underline outline-offset-2 hover:text-babylon-ink">
        All past sessions
      </Link>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="panel p-6">
          {embed ? (
            <LivePlayer src={embed.src} title={`${brand.name} live guitar session`} />
          ) : (
            <p className="text-babylon-muted">No replay link was saved for this session.</p>
          )}
          {session.vodUrl ? (
            <p className="mt-3 text-sm text-babylon-muted">
              <a href={session.vodUrl} className="underline outline-offset-2 hover:text-babylon-ink" rel="noreferrer" target="_blank">
                Open the replay ↗
              </a>
            </p>
          ) : null}
          <div className="mt-6">
            <h2 className="text-2xl font-bold">Set list</h2>
            {setList.length ? (
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-babylon-muted">
                {setList.map((song) => (
                  <li key={song}>{song}</li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-babylon-muted">No set list was saved for this session.</p>
            )}
          </div>
        </section>
        <aside className="grid gap-6">
          {joinUrl ? (
            <a href={joinUrl} className="inline-block w-fit self-start rounded-full bg-gradient-to-r from-babylon-amber to-babylon-red px-5 py-3 font-bold shadow-glow" rel="noreferrer" target="_blank">
              Join the Discord chat ↗
            </a>
          ) : null}
          <LiveChat
            sessionId={session.id}
            live={false}
            initialMessages={session.chat}
            labels={{
              title: "Saved chat",
              empty: "No chat messages were saved for this session.",
              unavailable: "No chat messages were saved for this session.",
              readonly: "Archived Discord transcript. Chat still happens on Discord.",
            }}
          />
        </aside>
      </div>
    </main>
  );
}
