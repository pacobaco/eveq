import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as archiveGet, POST as archivePost } from '@/app/api/live/archive/route';
import { GET as chatGet } from '@/app/api/live/chat/route';
import { POST as goingLivePost } from '@/app/api/live/going-live/route';
import { POST as overlayPost } from '@/app/api/live/overlay/route';
import { POST as setlistPost } from '@/app/api/live/setlist/route';
import { archiveLiveSession } from '@/lib/live/archive';
import { clearChatCache } from '@/lib/live/chat-cache';
import { discordChatConfigured, discordJoinUrl, readLiveConfig, streamConfigured } from '@/lib/live/config';
import { dailyThreadName, sanitizeChatMessage } from '@/lib/live/discord';
import { liveEmbed } from '@/lib/live/embed';
import { memoryExtrasStore } from '@/lib/live/extras-store';
import { archiveAuthorized, isLiveSessionsEnabled } from '@/lib/live/flags';
import { announceGoingLive, goingLiveCopy } from '@/lib/live/going-live';
import { listLiveLessons } from '@/lib/live/lessons';
import { mergeOverlay, parseOverlayInput } from '@/lib/live/overlay';
import { isSessionLive, nextSessionStart, sessionToArchive, todayWindow, zonedLocalToUtc } from '@/lib/live/schedule';
import { parseSetList } from '@/lib/live/setlist';
import { fileLiveStore, memoryLiveStore } from '@/lib/live/store';
import { visibleNav } from '@/lib/site';

const dir = mkdtempSync(path.join(tmpdir(), 'jb-live-'));

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv('LIVE_SESSIONS_ENABLED', '');
  vi.stubEnv('LIVE_ARCHIVE_SECRET', '');
  vi.stubEnv('CRON_SECRET', '');
  vi.stubEnv('POSTGRES_URL', '');
  vi.stubEnv('DATABASE_URL', '');
  vi.stubEnv('LIVE_STORE_PATH', path.join(dir, `${Date.now()}-${Math.random()}.json`));
  vi.stubEnv('DISCORD_BOT_TOKEN', '');
  vi.stubEnv('DISCORD_GUILD_ID', '');
  vi.stubEnv('DISCORD_LIVE_CHANNEL_ID', '');
  vi.stubEnv('LIVE_YOUTUBE_CHANNEL_ID', '');
  vi.stubEnv('LIVE_TIP_URL', '');
  vi.stubEnv('DISCORD_LIVE_WEBHOOK_URL', '');
  vi.stubEnv('LIVE_ADMIN_SECRET', '');
  vi.stubEnv('LIVE_OVERLAY_SECRET', '');
  vi.stubEnv('LIVE_EXTRAS_PATH', path.join(dir, `extras-${Date.now()}-${Math.random()}.json`));
  vi.stubEnv('YOUTUBE_API_KEY', '');
  clearChatCache();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'info').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('live sessions flag', () => {
  it('stays off unless LIVE_SESSIONS_ENABLED is explicitly on', () => {
    expect(isLiveSessionsEnabled({})).toBe(false);
    expect(isLiveSessionsEnabled({ LIVE_SESSIONS_ENABLED: '' })).toBe(false);
    expect(isLiveSessionsEnabled({ LIVE_SESSIONS_ENABLED: 'false' })).toBe(false);
    expect(isLiveSessionsEnabled({ LIVE_SESSIONS_ENABLED: 'true' })).toBe(true);
    expect(isLiveSessionsEnabled({ LIVE_SESSIONS_ENABLED: '1' })).toBe(true);
  });

  it('hides the Live nav item while the flag is off', () => {
    expect(visibleNav(false).map((item) => item.href)).not.toContain('/live');
    expect(visibleNav(true).map((item) => item.href)).toContain('/live');
  });

  it('returns 404 from archive and chat routes when the flag or secret is missing', async () => {
    const archiveOff = await archiveGet(new Request('http://localhost/api/live/archive'));
    expect(archiveOff.status).toBe(404);
    const chatOff = await chatGet(new Request('http://localhost/api/live/chat'));
    expect(chatOff.status).toBe(404);

    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    const archiveNoSecret = await archivePost(new Request('http://localhost/api/live/archive', { method: 'POST' }));
    expect(archiveNoSecret.status).toBe(404);

    vi.stubEnv('LIVE_ARCHIVE_SECRET', 'archive-secret');
    const unauthorized = await archivePost(
      new Request('http://localhost/api/live/archive', {
        method: 'POST',
        headers: { authorization: 'Bearer wrong' },
      }),
    );
    expect(unauthorized.status).toBe(401);
  });
});

describe('live schedule and embeds', () => {
  it('defaults the daily slot to 20:00 America/New_York', () => {
    const config = readLiveConfig({});
    expect(config.sessionTime).toBe('20:00');
    expect(config.timeZone).toBe('America/New_York');
    expect(config.platform).toBe('youtube');
    expect(streamConfigured(config)).toBe(false);
  });

  it('treats the configured window as live and counts down to the next start', () => {
    const config = readLiveConfig({
      LIVE_SESSION_TIME: '20:00',
      LIVE_SESSION_TIMEZONE: 'America/New_York',
      LIVE_SESSION_DURATION_MINUTES: '90',
    });
    const start = zonedLocalToUtc(2026, 12, 20, 20, 0, 'America/New_York');
    expect(isSessionLive(config, new Date(start.getTime() + 10 * 60_000))).toBe(true);
    expect(isSessionLive(config, new Date(start.getTime() - 10 * 60_000))).toBe(false);
    expect(nextSessionStart(config, new Date(start.getTime() - 10 * 60_000)).toISOString()).toBe(start.toISOString());
    const after = new Date(start.getTime() + 91 * 60_000);
    expect(isSessionLive(config, after)).toBe(false);
    expect(sessionToArchive(config, after).id).toBe('2026-12-20');
    expect(todayWindow(config, start).id).toBe('2026-12-20');
  });

  it('builds a YouTube channel live embed and a Twitch parent embed', () => {
    const youtube = liveEmbed(readLiveConfig({ LIVE_YOUTUBE_CHANNEL_ID: 'UCabcdefghijklmnopqrstuv' }));
    expect(youtube?.src).toBe('https://www.youtube.com/embed/live_stream?channel=UCabcdefghijklmnopqrstuv');
    const twitch = liveEmbed(
      readLiveConfig({
        LIVE_STREAM_PLATFORM: 'twitch',
        LIVE_TWITCH_CHANNEL: 'johnnybabylon',
        NEXT_PUBLIC_SITE_URL: 'https://www.johnnybabylon.com',
      }),
    );
    expect(twitch?.src).toContain('https://player.twitch.tv/?channel=johnnybabylon');
    expect(twitch?.src).toContain('parent=www.johnnybabylon.com');
  });
});

describe('discord chat helpers', () => {
  it('keeps listener messages and drops bot or empty rows', () => {
    expect(
      sanitizeChatMessage({
        id: '1',
        content: '  that bend  ',
        timestamp: '2026-12-20T01:00:00.000Z',
        author: { username: 'ada', global_name: 'Ada' },
        type: 0,
      }),
    ).toEqual({
      id: '1',
      author: 'Ada',
      content: 'that bend',
      createdAt: '2026-12-20T01:00:00.000Z',
    });
    expect(sanitizeChatMessage({ id: '2', content: 'bot note', author: { username: 'bot', bot: true }, type: 0 })).toBeNull();
    expect(sanitizeChatMessage({ id: '3', content: '   ', author: { username: 'ada' }, type: 0 })).toBeNull();
    expect(dailyThreadName('2026-12-20')).toBe('live-2026-12-20');
  });

  it('prefers a Discord channel URL when guild and channel ids exist', () => {
    expect(
      discordJoinUrl(
        readLiveConfig({
          DISCORD_INVITE_URL: 'https://discord.gg/example',
          DISCORD_GUILD_ID: 'guild',
          DISCORD_LIVE_CHANNEL_ID: 'channel',
        }),
        'thread',
      ),
    ).toBe('https://discord.com/channels/guild/thread');
  });
});

describe('session archive', () => {
  it('stores the session record and Discord transcript, then updates the same day', async () => {
    const store = memoryLiveStore();
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/threads/active')) {
        return new Response(JSON.stringify({ threads: [{ id: 'thread-1', name: 'live-2026-12-20', parent_id: 'chan-1' }] }), { status: 200 });
      }
      if (url.includes('/channels/thread-1/messages')) {
        return new Response(
          JSON.stringify([
            {
              id: 'm2',
              content: 'second',
              timestamp: '2026-12-21T01:10:00.000Z',
              author: { username: 'bea' },
              type: 0,
            },
            {
              id: 'm1',
              content: 'first',
              timestamp: '2026-12-21T01:05:00.000Z',
              author: { username: 'ada' },
              type: 0,
            },
          ]),
          { status: 200 },
        );
      }
      return new Response('not found', { status: 404 });
    }) as unknown as typeof fetch;

    const env = {
      LIVE_SESSIONS_ENABLED: 'true',
      LIVE_YOUTUBE_CHANNEL_ID: 'UCabcdefghijklmnopqrstuv',
      LIVE_SESSION_TIME: '20:00',
      LIVE_SESSION_TIMEZONE: 'America/New_York',
      DISCORD_BOT_TOKEN: 'bot-token',
      DISCORD_GUILD_ID: 'guild-1',
      DISCORD_LIVE_CHANNEL_ID: 'chan-1',
    };

    const first = await archiveLiveSession({
      env,
      store,
      fetchImpl,
      now: new Date('2026-12-21T03:00:00.000Z'),
      sessionId: '2026-12-20',
      vodUrl: 'https://www.youtube.com/watch?v=dQw4w9wgGcQ',
      videoId: 'dQw4w9wgGcQ',
      durationMinutes: 87,
    });

    expect(first.created).toBe(true);
    expect(first.session?.id).toBe('2026-12-20');
    expect(first.session?.vodUrl).toContain('dQw4w9wgGcQ');
    expect(first.session?.durationMinutes).toBe(87);
    expect(first.session?.discordThreadId).toBe('thread-1');
    expect(first.session?.chat.map((row) => row.content)).toEqual(['first', 'second']);

    const second = await archiveLiveSession({
      env,
      store,
      fetchImpl,
      now: new Date('2026-12-21T03:10:00.000Z'),
      sessionId: '2026-12-20',
    });
    expect(second.created).toBe(false);
    expect((await store.list()).length).toBe(1);
  });

  it('refuses to archive while the flag is off', async () => {
    await expect(archiveLiveSession({ env: { LIVE_SESSIONS_ENABLED: '' }, store: memoryLiveStore() })).rejects.toThrow(
      /disabled/,
    );
  });

  it('writes and reads the JSON fallback store', async () => {
    const file = path.join(dir, 'roundtrip.json');
    const store = fileLiveStore(file);
    await store.upsert({
      id: '2026-12-19',
      date: '2026-12-19',
      title: 'Night session',
      streamUrl: 'https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv/live',
      vodUrl: 'https://www.youtube.com/watch?v=abcdefghijk',
      videoId: 'abcdefghijk',
      durationMinutes: 90,
      platform: 'youtube',
      discordChannelId: 'chan',
      discordThreadId: 'thread',
      archivedAt: '2026-12-20T03:00:00.000Z',
      chat: [{ id: 'm1', author: 'Ada', content: 'hello', createdAt: '2026-12-20T01:00:00.000Z' }],
      setList: ['Opener'],
    });
    const loaded = await store.get('2026-12-19');
    expect(loaded?.chat[0]?.content).toBe('hello');
    expect((await store.list())[0]?.id).toBe('2026-12-19');
  });

  it('archives through the secret-protected route when the flag is on', async () => {
    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    vi.stubEnv('LIVE_ARCHIVE_SECRET', 'archive-secret');
    vi.stubEnv('LIVE_YOUTUBE_CHANNEL_ID', 'UCabcdefghijklmnopqrstuv');
    const response = await archivePost(
      new Request('http://localhost/api/live/archive', {
        method: 'POST',
        headers: { authorization: 'Bearer archive-secret', 'content-type': 'application/json' },
        body: JSON.stringify({
          sessionId: '2026-12-18',
          title: 'Archive route session',
          videoId: 'abcdefghijk',
          vodUrl: 'https://www.youtube.com/watch?v=abcdefghijk',
        }),
      }),
    );
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { success: boolean; id: string };
    expect(payload).toMatchObject({ success: true, id: '2026-12-18' });
  });

  it('accepts CRON_SECRET as the archive bearer token', () => {
    expect(archiveAuthorized('Bearer cron-secret', 'cron-secret')).toBe(true);
    expect(archiveAuthorized('Bearer nope', 'cron-secret')).toBe(false);
    expect(archiveAuthorized(null, 'cron-secret')).toBe(false);
  });

  it('does not invent a session when no replay id is available', async () => {
    const store = memoryLiveStore();
    const result = await archiveLiveSession({
      env: { LIVE_SESSIONS_ENABLED: 'true', LIVE_YOUTUBE_CHANNEL_ID: 'UCabcdefghijklmnopqrstuv' },
      store,
      now: new Date('2026-12-21T03:00:00.000Z'),
      sessionId: '2026-12-20',
    });
    expect(result.skipped).toBe(true);
    expect(await store.list()).toEqual([]);
  });
});

describe('live extras', () => {
  it('requires guild, channel, and bot token before chat is configured', () => {
    expect(discordChatConfigured(readLiveConfig({ DISCORD_BOT_TOKEN: 't', DISCORD_LIVE_CHANNEL_ID: 'c' }))).toBe(false);
    expect(
      discordChatConfigured(readLiveConfig({ DISCORD_BOT_TOKEN: 't', DISCORD_GUILD_ID: 'g', DISCORD_LIVE_CHANNEL_ID: 'c' })),
    ).toBe(true);
  });

  it('keeps the tip URL only when it is https', () => {
    expect(readLiveConfig({ LIVE_TIP_URL: 'https://ko-fi.com/johnnybabylon' }).tipUrl).toContain('ko-fi.com');
    expect(readLiveConfig({ LIVE_TIP_URL: 'http://example.com/tip' }).tipUrl).toBe('');
  });

  it('ships with no live lessons', () => {
    expect(listLiveLessons()).toEqual([]);
  });

  it('parses set lists and overlay query values', () => {
    expect(parseSetList('1. Opener\nCloser')).toEqual(['Opener', 'Closer']);
    const overlay = mergeOverlay(null, new URLSearchParams('title=Night+riff&key=E+minor&bpm=92'));
    expect(overlay).toMatchObject({ title: 'Night riff', key: 'E minor', bpm: '92' });
    expect(parseOverlayInput({ amp: 'Deluxe', pedals: 'drive, delay' }).pedals).toEqual(['drive', 'delay']);
  });

  it('announces going live once and skips the webhook when the URL is unset', async () => {
    const extras = memoryExtrasStore();
    const fetchImpl = vi.fn(async () => new Response('{}', { status: 200 })) as unknown as typeof fetch;
    const env = { LIVE_SESSIONS_ENABLED: 'true', LIVE_SESSION_TITLE: 'Night session' };
    const first = await announceGoingLive({ env, extras, fetchImpl, now: new Date('2026-12-21T01:10:00.000Z') });
    expect(first.alreadyAnnounced).toBe(false);
    expect(first.webhookSkipped).toBe(true);
    expect(fetchImpl).not.toHaveBeenCalled();
    const second = await announceGoingLive({ env, extras, fetchImpl, now: new Date('2026-12-21T01:20:00.000Z') });
    expect(second.alreadyAnnounced).toBe(true);
    const copy = goingLiveCopy(readLiveConfig(env), first.sessionId, { NEXT_PUBLIC_SITE_URL: 'https://www.johnnybabylon.com' });
    expect(copy.youtube).toContain('https://www.johnnybabylon.com/live');
    expect(copy.x).toContain('Live now');
    expect(JSON.stringify(copy)).not.toContain('vercel.app');
  });

  it('keeps going-live, overlay, and set-list routes closed without the flag or secret', async () => {
    expect((await goingLivePost(new Request('http://localhost/api/live/going-live', { method: 'POST' }))).status).toBe(404);
    expect((await overlayPost(new Request('http://localhost/api/live/overlay', { method: 'POST' }))).status).toBe(404);
    expect((await setlistPost(new Request('http://localhost/api/live/setlist', { method: 'POST' }))).status).toBe(404);

    vi.stubEnv('LIVE_SESSIONS_ENABLED', 'true');
    expect((await goingLivePost(new Request('http://localhost/api/live/going-live', { method: 'POST' }))).status).toBe(404);

    vi.stubEnv('LIVE_ADMIN_SECRET', 'admin-secret');
    const unauthorized = await goingLivePost(
      new Request('http://localhost/api/live/going-live', {
        method: 'POST',
        headers: { authorization: 'Bearer wrong' },
      }),
    );
    expect(unauthorized.status).toBe(401);
  });
});
