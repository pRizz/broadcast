import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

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
