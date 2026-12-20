import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readLiveBrand } from "@/lib/live/brand";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { getLiveLesson } from "@/lib/live/lessons";
import { getLiveSession } from "@/lib/live/store";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const brand = readLiveBrand();
  if (!isLiveSessionsEnabled()) return { title: "Not found", robots: { index: false, follow: false } };
  const { slug } = await params;
  const lesson = getLiveLesson(slug);
  return {
    title: lesson?.title || "Live lesson",
    description: `A short tone and lesson sheet from a ${brand.name} daily live guitar session.`,
  };
}

export default async function LiveLessonDetailPage({ params }: { params: Promise<Params> }) {
  if (!isLiveSessionsEnabled()) notFound();
  const { slug } = await params;
  const lesson = getLiveLesson(slug);
  if (!lesson) notFound();

  const brand = readLiveBrand();
  const session = await getLiveSession(lesson.sessionDate).catch(() => null);

  return (
    <main className="mx-auto w-[min(900px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-babylon-gold">Live Lessons</p>
      <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">{lesson.title}</h1>
      <p className="mt-4 text-babylon-muted">
        {session ? (
          <Link href={`/live/archive/${lesson.sessionDate}`} className="underline outline-offset-2 hover:text-babylon-ink">
            {`Session ${lesson.sessionDate}`}
          </Link>
        ) : (
          `Session ${lesson.sessionDate}`
        )}
        {lesson.key ? ` · ${lesson.key}` : ""}
        {lesson.bpm ? ` · ${lesson.bpm} BPM` : ""}
      </p>
      <Link href="/live/lessons" className="mt-4 inline-block text-sm underline outline-offset-2 hover:text-babylon-ink">
        All live lessons
      </Link>

      {lesson.tab ? (
        <section className="panel mt-8 p-6">
          <h2 className="text-2xl font-bold">Tab</h2>
          <pre className="mt-4 overflow-x-auto font-mono text-sm text-babylon-ink">{lesson.tab}</pre>
        </section>
      ) : null}
      {lesson.notes ? (
        <section className="panel mt-6 p-6">
          <h2 className="text-2xl font-bold">Notes</h2>
          <p className="mt-3 whitespace-pre-wrap text-babylon-muted">{lesson.notes}</p>
        </section>
      ) : null}
      {lesson.gear ? (
        <section className="panel mt-6 p-6">
          <h2 className="text-2xl font-bold">Gear and tone chain</h2>
          <p className="mt-3 whitespace-pre-wrap text-babylon-muted">{lesson.gear}</p>
        </section>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-4">
        <a href={brand.lessonBookingUrl} className="rounded-full bg-gradient-to-r from-babylon-amber to-babylon-red px-5 py-3 font-bold shadow-glow">
          Book a lesson
        </a>
        <a href={brand.studioVaultUrl} className="rounded-full border border-babylon-gold/60 px-5 py-3 font-bold hover:border-babylon-gold">
          Open Studio Vault
        </a>
      </div>
    </main>
  );
}
