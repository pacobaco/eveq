import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmbedResize } from "@/components/EmbedResize";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { listLiveSessions } from "@/lib/live/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live archive",
  robots: { index: false, follow: false },
};

export default async function EmbedArchivePage() {
  if (!isLiveSessionsEnabled()) notFound();
  const sessions = await listLiveSessions().catch(() => []);

  return (
    <main className="p-4">
      <EmbedResize />
      <h1 className="font-serif text-3xl">Session archive</h1>
      <div className="mt-4 grid gap-3">
        {sessions.length === 0 ? (
          <p className="panel p-4 text-babylon-muted">No sessions have been archived yet.</p>
        ) : (
          sessions.map((session) => (
            <a key={session.id} href={`/live/archive/${session.id}`} target="_blank" rel="noreferrer" className="panel block p-4">
              <p className="font-mono text-xs uppercase tracking-[.22em] text-babylon-gold">{session.date}</p>
              <h2 className="mt-1 text-xl font-bold">{session.title}</h2>
            </a>
          ))
        )}
      </div>
    </main>
  );
}
