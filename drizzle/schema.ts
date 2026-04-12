import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const linkedAccounts = sqliteTable(
  "linked_accounts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    platform: text("platform").notNull(),
    label: text("label").notNull(),
    handle: text("handle").notNull(),
    authStatePath: text("auth_state_path").notNull(),
    notes: text("notes").notNull().default(""),
    isEnabled: integer("is_enabled", { mode: "boolean" })
      .notNull()
      .default(true),
    readinessStatus: text("readiness_status").notNull().default("unknown"),
    readinessMessage: text("readiness_message")
      .notNull()
      .default("Not checked yet"),
    lastCheckedAt: integer("last_checked_at", { mode: "timestamp_ms" }),
    deletedAt: integer("deleted_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("linked_accounts_active_idx").on(
      table.deletedAt,
      table.isEnabled,
      table.updatedAt,
    ),
    index("linked_accounts_platform_idx").on(table.platform, table.deletedAt),
  ],
);

export type LinkedAccountRow = typeof linkedAccounts.$inferSelect;
export type NewLinkedAccountRow = typeof linkedAccounts.$inferInsert;

export const postDrafts = sqliteTable(
  "post_drafts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    status: text("status").notNull().default("active"),
    archivedAt: integer("archived_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("post_drafts_status_idx").on(table.status, table.updatedAt),
    index("post_drafts_archived_idx").on(table.archivedAt, table.updatedAt),
  ],
);

export const postDraftDestinations = sqliteTable(
  "post_draft_destinations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    draftId: integer("draft_id")
      .notNull()
      .references(() => postDrafts.id, { onDelete: "cascade" }),
    linkedAccountId: integer("linked_account_id")
      .notNull()
      .references(() => linkedAccounts.id),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("post_draft_destinations_draft_idx").on(table.draftId),
    index("post_draft_destinations_account_idx").on(table.linkedAccountId),
    uniqueIndex("post_draft_destinations_unique_idx").on(
      table.draftId,
      table.linkedAccountId,
    ),
  ],
);

export const postQueueDestinations = sqliteTable(
  "post_queue_destinations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    draftId: integer("draft_id")
      .notNull()
      .references(() => postDrafts.id, { onDelete: "cascade" }),
    linkedAccountId: integer("linked_account_id")
      .notNull()
      .references(() => linkedAccounts.id),
    scheduledFor: integer("scheduled_for", { mode: "timestamp_ms" }).notNull(),
    status: text("status").notNull().default("pending"),
    pausedAt: integer("paused_at", { mode: "timestamp_ms" }),
    canceledAt: integer("canceled_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("post_queue_destinations_draft_idx").on(
      table.draftId,
      table.status,
      table.scheduledFor,
    ),
    index("post_queue_destinations_account_idx").on(
      table.linkedAccountId,
      table.status,
      table.scheduledFor,
    ),
  ],
);

export type PostDraftRow = typeof postDrafts.$inferSelect;
export type NewPostDraftRow = typeof postDrafts.$inferInsert;
export type PostDraftDestinationRow = typeof postDraftDestinations.$inferSelect;
export type NewPostDraftDestinationRow =
  typeof postDraftDestinations.$inferInsert;
export type PostQueueDestinationRow = typeof postQueueDestinations.$inferSelect;
export type NewPostQueueDestinationRow =
  typeof postQueueDestinations.$inferInsert;
