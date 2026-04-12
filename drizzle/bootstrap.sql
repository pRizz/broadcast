PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS linked_accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL,
  label TEXT NOT NULL,
  handle TEXT NOT NULL,
  auth_state_path TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  is_enabled INTEGER NOT NULL DEFAULT 1,
  readiness_status TEXT NOT NULL DEFAULT 'unknown',
  readiness_message TEXT NOT NULL DEFAULT 'Not checked yet',
  last_checked_at INTEGER,
  deleted_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS linked_accounts_active_idx
  ON linked_accounts (deleted_at, is_enabled, updated_at);

CREATE INDEX IF NOT EXISTS linked_accounts_platform_idx
  ON linked_accounts (platform, deleted_at);

CREATE TABLE IF NOT EXISTS post_drafts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  archived_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS post_drafts_status_idx
  ON post_drafts (status, updated_at);

CREATE INDEX IF NOT EXISTS post_drafts_archived_idx
  ON post_drafts (archived_at, updated_at);

CREATE TABLE IF NOT EXISTS post_draft_destinations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  draft_id INTEGER NOT NULL REFERENCES post_drafts(id) ON DELETE CASCADE,
  linked_account_id INTEGER NOT NULL REFERENCES linked_accounts(id),
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS post_draft_destinations_draft_idx
  ON post_draft_destinations (draft_id);

CREATE INDEX IF NOT EXISTS post_draft_destinations_account_idx
  ON post_draft_destinations (linked_account_id);

CREATE UNIQUE INDEX IF NOT EXISTS post_draft_destinations_unique_idx
  ON post_draft_destinations (draft_id, linked_account_id);

CREATE TABLE IF NOT EXISTS post_queue_destinations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  draft_id INTEGER NOT NULL REFERENCES post_drafts(id) ON DELETE CASCADE,
  linked_account_id INTEGER NOT NULL REFERENCES linked_accounts(id),
  scheduled_for INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  paused_at INTEGER,
  canceled_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS post_queue_destinations_draft_idx
  ON post_queue_destinations (draft_id, status, scheduled_for);

CREATE INDEX IF NOT EXISTS post_queue_destinations_account_idx
  ON post_queue_destinations (linked_account_id, status, scheduled_for);
