import type { LiveConfig } from './config';

export type SessionWindow = {
  id: string;
  date: string;
  start: Date;
  end: Date;
};

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function sessionDateId(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function zonedParts(date: Date, timeZone: string): ZonedParts {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const bag: Record<string, string> = {};
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== 'literal') bag[part.type] = part.value;
  }
  return {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour: Number(bag.hour),
    minute: Number(bag.minute),
    second: Number(bag.second),
  };
}

/** Instant for a wall-clock time in `timeZone`. Iterates the offset so DST stays correct. */
export function zonedLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const wanted = Date.UTC(year, month - 1, day, hour, minute, 0);
  let utc = wanted;
  for (let i = 0; i < 4; i += 1) {
    const parts = zonedParts(new Date(utc), timeZone);
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const delta = wanted - asUtc;
    if (delta === 0) break;
    utc += delta;
  }
  return new Date(utc);
}

function parseClock(time: string): { hour: number; minute: number } {
  const [hour, minute] = time.split(':').map((part) => Number(part));
  return { hour: hour || 0, minute: minute || 0 };
}

function addCalendarDays(year: number, month: number, day: number, days: number): { year: number; month: number; day: number } {
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate() };
}

export function windowForDate(config: LiveConfig, year: number, month: number, day: number): SessionWindow {
  const clock = parseClock(config.sessionTime);
  const start = zonedLocalToUtc(year, month, day, clock.hour, clock.minute, config.timeZone);
  const end = new Date(start.getTime() + config.durationMinutes * 60_000);
  const id = sessionDateId(year, month, day);
  return { id, date: id, start, end };
}

export function todayWindow(config: LiveConfig, now: Date = new Date()): SessionWindow {
  const parts = zonedParts(now, config.timeZone);
  return windowForDate(config, parts.year, parts.month, parts.day);
}

export function isSessionLive(config: LiveConfig, now: Date = new Date()): boolean {
  const window = todayWindow(config, now);
  return now >= window.start && now < window.end;
}

export function nextSessionStart(config: LiveConfig, now: Date = new Date()): Date {
  const today = todayWindow(config, now);
  if (now < today.start) return today.start;
  const parts = zonedParts(now, config.timeZone);
  const tomorrow = addCalendarDays(parts.year, parts.month, parts.day, 1);
  return windowForDate(config, tomorrow.year, tomorrow.month, tomorrow.day).start;
}

/** Session that should be archived: today's window once it has ended, otherwise yesterday. */
export function sessionToArchive(config: LiveConfig, now: Date = new Date()): SessionWindow {
  const today = todayWindow(config, now);
  if (now >= today.end) return today;
  const parts = zonedParts(now, config.timeZone);
  const yesterday = addCalendarDays(parts.year, parts.month, parts.day, -1);
  return windowForDate(config, yesterday.year, yesterday.month, yesterday.day);
}

export function formatCountdown(ms: number): { hours: number; minutes: number; seconds: number; totalMs: number } {
  const totalMs = Math.max(0, ms);
  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs,
  };
}
