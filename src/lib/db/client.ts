import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../../drizzle/schema";

const databasePath = path.resolve(process.cwd(), "drizzle/db.sqlite");
mkdirSync(path.dirname(databasePath), { recursive: true });

const sqlite = new Database(databasePath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

let hasBootstrappedDatabase = false;

function ensureDatabaseReady() {
  if (hasBootstrappedDatabase) {
    return;
  }

  const bootstrapPath = path.resolve(process.cwd(), "drizzle/bootstrap.sql");
  const bootstrapSql = readFileSync(bootstrapPath, "utf8");

  sqlite.exec(bootstrapSql);
  hasBootstrappedDatabase = true;
}

ensureDatabaseReady();

export const db = drizzle(sqlite, { schema });
