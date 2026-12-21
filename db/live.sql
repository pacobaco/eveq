-- Daily live guitar sessions and archived Discord chat. The app also runs this
-- on first use when POSTGRES_URL or DATABASE_URL is set. Safe to run more than once.

CREATE TABLE IF NOT EXISTS live_sessions (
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
);

ALTER TABLE live_sessions DROP CONSTRAINT IF EXISTS live_sessions_platform_chk;
ALTER TABLE live_sessions ADD CONSTRAINT live_sessions_platform_chk CHECK (platform IN ('youtube', 'twitch', 'kick', 'owncast', 'hls'));

ALTER TABLE live_sessions ADD COLUMN IF NOT EXISTS set_list jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS live_sessions_date_idx ON live_sessions (date DESC);

CREATE TABLE IF NOT EXISTS live_going_live (
  session_id text PRIMARY KEY,
  announced_at timestamptz NOT NULL,
  webhook_posted boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS live_overlay (
  id text PRIMARY KEY,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL
);
