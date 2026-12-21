import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { LiveLesson } from './types';

type Env = Record<string, string | undefined>;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function liveLessonsPath(env: Env = process.env as Env): string {
  const configured = env.LIVE_LESSONS_PATH?.trim();
  if (configured) return configured;
  return path.join(process.cwd(), 'data', 'live-lessons.json');
}

function asLesson(value: unknown): LiveLesson | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const slug = String(row.slug ?? '').trim();
  const title = String(row.title ?? '').trim();
  const sessionDate = String(row.sessionDate ?? '').trim();
  if (!SLUG_RE.test(slug) || !title || !/^\d{4}-\d{2}-\d{2}$/.test(sessionDate)) return null;
  const bpmRaw = row.bpm == null || row.bpm === '' ? null : Number(row.bpm);
  return {
    slug,
    title: title.slice(0, 160),
    sessionDate,
    key: String(row.key ?? '').trim().slice(0, 40),
    bpm: Number.isFinite(bpmRaw) ? Math.round(bpmRaw as number) : null,
    tab: String(row.tab ?? '').trim().slice(0, 8000),
    notes: String(row.notes ?? '').trim().slice(0, 8000),
    gear: String(row.gear ?? '').trim().slice(0, 2000),
  };
}

/** Lessons come only from the data file. An empty or missing file means no lessons. */
export function listLiveLessons(env: Env = process.env as Env): LiveLesson[] {
  try {
    const parsed = JSON.parse(readFileSync(liveLessonsPath(env), 'utf8')) as unknown;
    const rows = Array.isArray(parsed) ? parsed : [];
    const seen = new Set<string>();
    const lessons: LiveLesson[] = [];
    for (const row of rows) {
      const lesson = asLesson(row);
      if (!lesson || seen.has(lesson.slug)) continue;
      seen.add(lesson.slug);
      lessons.push(lesson);
    }
    return lessons;
  } catch {
    return [];
  }
}

export function getLiveLesson(slug: string, env: Env = process.env as Env): LiveLesson | null {
  return listLiveLessons(env).find((lesson) => lesson.slug === slug) ?? null;
}
