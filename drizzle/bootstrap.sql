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
