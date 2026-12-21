import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { readBrand } from 'eveq/brand';
import { getLiveLesson, getLiveSession, isLiveSessionsEnabled } from 'eveq/server';

export const dynamic = 'force-dynamic';

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  if (!isLiveSessionsEnabled()) return { title: 'Not found', robots: { index: false, follow: false } };
  const { slug } = await params;
  const lesson = getLiveLesson(slug);
  return {
    title: lesson?.title || 'Live lesson',
    description: 'A short tone and lesson sheet from a daily live session.',
  };
}

export default async function LiveLessonDetailPage({ params }: { params: Promise<Params> }) {
  if (!isLiveSessionsEnabled()) notFound();
  const { slug } = await params;
  const lesson = getLiveLesson(slug);
  if (!lesson) notFound();

  const brand = readBrand();
  const session = await getLiveSession(lesson.sessionDate).catch(() => null);

  return (
    <main className="mx-auto w-[min(900px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-eveq-accent">Live Lessons</p>
      <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">{lesson.title}</h1>
      <p className="mt-4 text-eveq-muted">
        {session ? (
          <Link href={`/live/archive/${lesson.sessionDate}`} className="underline outline-offset-2 hover:text-eveq-ink">
            {`Session ${lesson.sessionDate}`}
          </Link>
        ) : (
          `Session ${lesson.sessionDate}`
        )}
        {lesson.key ? ` · ${lesson.key}` : ''}
        {lesson.bpm ? ` · ${lesson.bpm} BPM` : ''}
      </p>
      <Link href="/live/lessons" className="mt-4 inline-block text-sm underline outline-offset-2 hover:text-eveq-ink">
        All live lessons
      </Link>

      {lesson.tab ? (
        <section className="panel mt-8 p-6">
          <h2 className="text-2xl font-bold">Tab</h2>
          <pre className="mt-4 overflow-x-auto font-mono text-sm text-eveq-ink">{lesson.tab}</pre>
        </section>
      ) : null}
      {lesson.notes ? (
        <section className="panel mt-6 p-6">
          <h2 className="text-2xl font-bold">Notes</h2>
          <p className="mt-3 whitespace-pre-wrap text-eveq-muted">{lesson.notes}</p>
        </section>
      ) : null}
      {lesson.gear ? (
        <section className="panel mt-6 p-6">
          <h2 className="text-2xl font-bold">Gear and tone chain</h2>
          <p className="mt-3 whitespace-pre-wrap text-eveq-muted">{lesson.gear}</p>
        </section>
      ) : null}

      {brand.lessonBookingUrl || brand.studioVaultUrl ? (
        <div className="mt-8 flex flex-wrap gap-4">
          {brand.lessonBookingUrl ? (
            <a href={brand.lessonBookingUrl} className="rounded-full bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 px-5 py-3 font-bold shadow-glow">
              Book a lesson
            </a>
          ) : null}
          {brand.studioVaultUrl ? (
            <a href={brand.studioVaultUrl} className="rounded-full border border-eveq-accent/60 px-5 py-3 font-bold hover:border-eveq-accent">
              Open Studio Vault
            </a>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
