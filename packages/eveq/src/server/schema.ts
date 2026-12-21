import { readFileSync } from 'node:fs';
import path from 'node:path';

/** Same statements as db/live.sql. Embedded so a serverless bundle does not depend on the file being traced. */
export const LIVE_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS live_sessions (
  id text PRIMARY KEY,
  date text NOT NULL,
  title text NOT NULL,
  stream_url text NOT NULL,
  vod_url text NOT NULL,
  video_id text NOT NULL DEFAULT '',
  duration_minutes integer,
  platform text NOT NULL,
  discord_channel_id text NOT NULL DEFAULT '',
  discord_thread_id text NOT NULL DEFAULT '',
  archived_at timestamptz NOT NULL,
  chat jsonb NOT NULL DEFAULT '[]'::jsonb,
  set_list jsonb NOT NULL DEFAULT '[]'::jsonb,
  CONSTRAINT live_sessions_platform_chk CHECK (platform IN ('youtube', 'twitch', 'kick', 'owncast', 'hls'))
)`,
  `ALTER TABLE live_sessions ADD COLUMN IF NOT EXISTS set_list jsonb NOT NULL DEFAULT '[]'::jsonb`,
  `ALTER TABLE live_sessions DROP CONSTRAINT IF EXISTS live_sessions_platform_chk`,
  `ALTER TABLE live_sessions ADD CONSTRAINT live_sessions_platform_chk CHECK (platform IN ('youtube', 'twitch', 'kick', 'owncast', 'hls'))`,
  `CREATE INDEX IF NOT EXISTS live_sessions_date_idx ON live_sessions (date DESC)`,
  `CREATE TABLE IF NOT EXISTS live_going_live (
  session_id text PRIMARY KEY,
  announced_at timestamptz NOT NULL,
  webhook_posted boolean NOT NULL DEFAULT false
)`,
  `CREATE TABLE IF NOT EXISTS live_overlay (
  id text PRIMARY KEY,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL
)`,
] as const;

export function liveSchemaFile() {
  return readFileSync(path.join(process.cwd(), 'db', 'live.sql'), 'utf8');
}
