import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EmbedResize } from 'eveq/components';
import { isLiveSessionsEnabled, listLiveSessions } from 'eveq/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Embed archive',
  robots: { index: false, follow: false },
};

export default async function EmbedArchivePage() {
  if (!isLiveSessionsEnabled()) notFound();
  const sessions = await listLiveSessions().catch(() => []);

  return (
    <main className="p-4">
      <EmbedResize />
      <h1 className="font-serif text-3xl tracking-[-.04em]">Session archive</h1>
      <div className="mt-4 grid gap-3">
        {sessions.length === 0 ? (
          <p className="panel p-4 text-eveq-muted">No sessions have been archived yet.</p>
        ) : (
          sessions.map((session) => (
            <a key={session.id} href={`/live/archive/${session.id}`} target="_blank" rel="noreferrer" className="panel block p-4 hover:border-eveq-accent">
              <p className="font-mono text-xs uppercase tracking-[.22em] text-eveq-accent">{session.date}</p>
              <h2 className="mt-1 text-xl font-bold">{session.title}</h2>
            </a>
          ))
        )}
      </div>
    </main>
  );
}
