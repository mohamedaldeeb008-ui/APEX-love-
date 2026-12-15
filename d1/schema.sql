-- Cloudflare D1 Schema for Between Us (APEX Love)
-- Matches all read/write operations in server/db.ts + serverless concurrency & rate-limit tables.

CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  experience_id TEXT NOT NULL DEFAULT 'between-us-kamee',
  submission_id TEXT UNIQUE,
  answers_json TEXT NOT NULL,
  heart_note TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT 'ar' CHECK (language IN ('ar', 'en')),
  consent_given INTEGER NOT NULL CHECK (consent_given = 1),
  email_delivered INTEGER NOT NULL DEFAULT 0,
  email_message_id TEXT NOT NULL DEFAULT '',
  supabase_saved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_submissions_experience_created
  ON submissions (experience_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_submissions_submission_id
  ON submissions (submission_id)
  WHERE submission_id IS NOT NULL;

-- Ephemeral atomic mutex for concurrent POST /api/submissions deduplication (zero personal data)
CREATE TABLE IF NOT EXISTS submission_locks (
  submission_id TEXT PRIMARY KEY,
  locked_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS experience_settings (
  experience_id TEXT PRIMARY KEY,
  recipient_email TEXT NOT NULL DEFAULT '',
  sender_from TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS studio_config (
  id TEXT PRIMARY KEY,
  config_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS owner_auth (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  password_hash TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL
);
