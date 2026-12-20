import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readLiveBrand } from "@/lib/live/brand";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { listLiveSessions } from "@/lib/live/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const brand = readLiveBrand();
  if (!isLiveSessionsEnabled()) return { title: "Not found", robots: { index: false, follow: false } };
  return {
    title: "Live archive",
    description: `Past ${brand.name} daily live guitar sessions, with replays and saved Discord chat.`,
  };
}

export default async function LiveArchivePage() {
  if (!isLiveSessionsEnabled()) notFound();
  const sessions = await listLiveSessions().catch(() => []);

  return (
    <main className="mx-auto w-[min(1000px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-babylon-gold">Session Archive</p>
      <h1 className="mt-4 font-serif text-6xl tracking-[-.06em]">Every daily session, saved.</h1>
      <p className="mt-5 max-w-3xl text-lg text-babylon-muted">Replay the stream and read the Discord chat that was saved when the session ended.</p>
      <Link href="/live" className="mt-6 inline-block text-sm underline outline-offset-2 hover:text-babylon-ink">
        Back to the live page
      </Link>
      <div className="mt-8 grid gap-4">
        {sessions.length === 0 ? (
          <p className="panel p-6 text-babylon-muted">No sessions have been archived yet.</p>
        ) : (
          sessions.map((session) => (
            <Link key={session.id} href={`/live/archive/${session.id}`} className="panel block p-6 hover:border-babylon-gold">
              <p className="font-mono text-xs uppercase tracking-[.22em] text-babylon-gold">{session.date}</p>
              <h2 className="mt-2 text-2xl font-bold">{session.title}</h2>
              <p className="mt-2 text-babylon-muted">
                {session.durationMinutes ? `${session.durationMinutes} minutes` : "Duration not recorded"}
                {" · "}
                {`${session.chat.length} chat messages`}
              </p>
            </Link>
          ))
        )}
      </div>
    </main>
  );
}
