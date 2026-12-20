import { Pool, type PoolClient } from 'pg';
import { LIVE_SCHEMA_STATEMENTS } from './schema';
import type { ChatMessage, GoingLiveRecord, LiveSession, LiveStore, OverlayState } from './types';

type Queryable = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
};

export type LiveDb = {
  connect: () => Promise<Queryable & { release: () => void }>;
};

const pools = new Map<string, Pool>();

export function liveDatabaseUrl(env: Record<string, string | undefined> = process.env as Record<string, string | undefined>) {
  return env.POSTGRES_URL?.trim() || env.DATABASE_URL?.trim() || '';
}

function poolFor(url: string) {
  let pool = pools.get(url);
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 1 });
    pools.set(url, pool);
  }
  return pool;
}

function parsePlatform(value: string): LiveSession['platform'] {
  if (value === 'twitch' || value === 'kick' || value === 'owncast' || value === 'hls') return value;
  return 'youtube';
}

function iso(value: unknown) {
  if (value instanceof Date) return value.toISOString();
  return typeof value === 'string' ? value : '';
}

function asStringList(value: unknown): string[] {
  const rows = typeof value === 'string' ? (JSON.parse(value) as unknown) : value;
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => String(row ?? '').trim()).filter(Boolean).slice(0, 80);
}

function asChat(value: unknown): ChatMessage[] {
  const rows = typeof value === 'string' ? (JSON.parse(value) as unknown) : value;
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => {
      if (!row || typeof row !== 'object') return null;
      const item = row as Record<string, unknown>;
      const id = String(item.id ?? '').trim();
      const content = String(item.content ?? '').trim();
      if (!id || !content) return null;
      return {
        id,
        author: String(item.author ?? 'Listener').slice(0, 80),
        content: content.slice(0, 2000),
        createdAt: iso(item.createdAt) || new Date().toISOString(),
      } satisfies ChatMessage;
    })
    .filter((row): row is ChatMessage => Boolean(row));
}

function toSession(row: Record<string, unknown>): LiveSession {
  const duration = row.duration_minutes == null ? null : Number(row.duration_minutes);
  return {
    id: String(row.id),
    date: String(row.date),
    title: String(row.title),
    streamUrl: String(row.stream_url),
    vodUrl: String(row.vod_url),
    videoId: String(row.video_id ?? ''),
    durationMinutes: Number.isFinite(duration) ? duration : null,
    platform: parsePlatform(String(row.platform)),
    discordChannelId: String(row.discord_channel_id ?? ''),
    discordThreadId: String(row.discord_thread_id ?? ''),
    archivedAt: iso(row.archived_at),
    chat: asChat(row.chat),
    setList: asStringList(row.set_list),
  };
}

const prepared = new WeakSet<LiveDb>();

async function ensureSchema(db: LiveDb) {
  if (prepared.has(db)) return;
  const client = await db.connect();
  try {
    for (const statement of LIVE_SCHEMA_STATEMENTS) await client.query(statement);
    prepared.add(db);
  } finally {
    client.release();
  }
}

export function postgresLiveStore(db: LiveDb): LiveStore {
  return {
    async list() {
      await ensureSchema(db);
      const client = await db.connect();
      try {
        const result = await client.query(
          `SELECT id, date, title, stream_url, vod_url, video_id, duration_minutes, platform,
                  discord_channel_id, discord_thread_id, archived_at, chat, set_list
             FROM live_sessions
            ORDER BY date DESC, archived_at DESC`,
        );
        return result.rows.map(toSession);
      } finally {
        client.release();
      }
    },
    async get(id) {
      await ensureSchema(db);
      const client = await db.connect();
      try {
        const result = await client.query(
          `SELECT id, date, title, stream_url, vod_url, video_id, duration_minutes, platform,
                  discord_channel_id, discord_thread_id, archived_at, chat, set_list
             FROM live_sessions WHERE id = $1`,
          [id],
        );
        return result.rows[0] ? toSession(result.rows[0]) : null;
      } finally {
        client.release();
      }
    },
    async upsert(session) {
      await ensureSchema(db);
      const client = await db.connect();
      try {
        await client.query(
          `INSERT INTO live_sessions
            (id, date, title, stream_url, vod_url, video_id, duration_minutes, platform,
             discord_channel_id, discord_thread_id, archived_at, chat, set_list)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb)
           ON CONFLICT (id) DO UPDATE SET
             date = EXCLUDED.date,
             title = EXCLUDED.title,
             stream_url = EXCLUDED.stream_url,
             vod_url = EXCLUDED.vod_url,
             video_id = EXCLUDED.video_id,
             duration_minutes = EXCLUDED.duration_minutes,
             platform = EXCLUDED.platform,
             discord_channel_id = EXCLUDED.discord_channel_id,
             discord_thread_id = EXCLUDED.discord_thread_id,
             archived_at = EXCLUDED.archived_at,
             chat = EXCLUDED.chat,
             set_list = EXCLUDED.set_list`,
          [
            session.id,
            session.date,
            session.title,
            session.streamUrl,
            session.vodUrl,
            session.videoId,
            session.durationMinutes,
            session.platform,
            session.discordChannelId,
            session.discordThreadId,
            session.archivedAt,
            JSON.stringify(session.chat),
            JSON.stringify(session.setList ?? []),
          ],
        );
      } finally {
        client.release();
      }
    },
  };
}

function dbFromUrl(url: string): LiveDb {
  const pool = poolFor(url);
  return {
    connect: async () => {
      const client: PoolClient = await pool.connect();
      return {
        query: (sql, params) => client.query(sql, params),
        release: () => client.release(),
      };
    },
  };
}

export function postgresLiveStoreFromUrl(url: string) {
  return postgresLiveStore(dbFromUrl(url));
}

function asOverlay(value: unknown): OverlayState | null {
  const row = typeof value === 'string' ? (JSON.parse(value) as unknown) : value;
  if (!row || typeof row !== 'object') return null;
  const item = row as Record<string, unknown>;
  const pedals = Array.isArray(item.pedals) ? item.pedals.map((pedal) => String(pedal ?? '').trim()).filter(Boolean).slice(0, 16) : [];
  return {
    title: String(item.title ?? '').trim().slice(0, 160),
    key: String(item.key ?? '').trim().slice(0, 40),
    bpm: String(item.bpm ?? '').trim().slice(0, 8),
    amp: String(item.amp ?? '').trim().slice(0, 160),
    pedals,
    updatedAt: iso(item.updatedAt) || '',
  };
}

export function postgresExtras(db: LiveDb) {
  return {
    async getGoingLive(sessionId: string): Promise<GoingLiveRecord | null> {
      await ensureSchema(db);
      const client = await db.connect();
      try {
        const result = await client.query(
          `SELECT session_id, announced_at, webhook_posted FROM live_going_live WHERE session_id = $1`,
          [sessionId],
        );
        const row = result.rows[0];
        if (!row) return null;
        return {
          sessionId: String(row.session_id),
          announcedAt: iso(row.announced_at),
          webhookPosted: Boolean(row.webhook_posted),
        };
      } finally {
        client.release();
      }
    },
    async markGoingLive(record: GoingLiveRecord): Promise<void> {
      await ensureSchema(db);
      const client = await db.connect();
      try {
        await client.query(
          `INSERT INTO live_going_live (session_id, announced_at, webhook_posted)
           VALUES ($1,$2,$3)
           ON CONFLICT (session_id) DO UPDATE SET
             announced_at = EXCLUDED.announced_at,
             webhook_posted = live_going_live.webhook_posted OR EXCLUDED.webhook_posted`,
          [record.sessionId, record.announcedAt, record.webhookPosted],
        );
      } finally {
        client.release();
      }
    },
    async getOverlay(): Promise<OverlayState | null> {
      await ensureSchema(db);
      const client = await db.connect();
      try {
        const result = await client.query(`SELECT payload FROM live_overlay WHERE id = $1`, ['current']);
        return result.rows[0] ? asOverlay(result.rows[0].payload) : null;
      } finally {
        client.release();
      }
    },
    async setOverlay(state: OverlayState): Promise<void> {
      await ensureSchema(db);
      const client = await db.connect();
      try {
        await client.query(
          `INSERT INTO live_overlay (id, payload, updated_at)
           VALUES ($1,$2::jsonb,$3)
           ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at`,
          ['current', JSON.stringify(state), state.updatedAt || new Date().toISOString()],
        );
      } finally {
        client.release();
      }
    },
  };
}

export function postgresExtrasFromUrl(url: string) {
  return postgresExtras(dbFromUrl(url));
}
