import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLiveSessionsEnabled, listLiveLessons } from 'eveq/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  if (!isLiveSessionsEnabled()) return { title: 'Not found', robots: { index: false, follow: false } };
  return {
    title: 'Live lessons',
    description: 'Short tone and lesson sheets taken from daily live sessions.',
  };
}

export default async function LiveLessonsPage() {
  if (!isLiveSessionsEnabled()) notFound();
  const lessons = listLiveLessons();

  return (
    <main className="mx-auto w-[min(1000px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-eveq-accent">Live Lessons</p>
      <h1 className="mt-4 font-serif text-6xl tracking-[-.06em]">A riff from the stream.</h1>
      <p className="mt-5 max-w-3xl text-lg text-eveq-muted">
        Each sheet is a short tone and lesson note from a saved session: key, BPM, tab or notes, and the gear chain.
      </p>
      <Link href="/live" className="mt-6 inline-block text-sm underline outline-offset-2 hover:text-eveq-ink">
        Back to the live page
      </Link>
      <div className="mt-8 grid gap-4">
        {lessons.length === 0 ? (
          <section className="panel p-6">
            <p className="text-eveq-muted">No live lessons have been published yet.</p>
            <p className="mt-3 text-sm text-eveq-muted">New sheets are added from the lesson template after a real session. Nothing is invented here.</p>
          </section>
        ) : (
          lessons.map((lesson) => (
            <Link key={lesson.slug} href={`/live/lessons/${lesson.slug}`} className="panel block p-6 hover:border-eveq-accent">
              <p className="font-mono text-xs uppercase tracking-[.22em] text-eveq-accent">{lesson.sessionDate}</p>
              <h2 className="mt-2 text-2xl font-bold">{lesson.title}</h2>
              <p className="mt-2 text-eveq-muted">
                {lesson.key || 'Key not noted'}
                {lesson.bpm ? ` · ${lesson.bpm} BPM` : ''}
              </p>
            </Link>
          ))
        )}
      </div>
    </main>
  );
}
