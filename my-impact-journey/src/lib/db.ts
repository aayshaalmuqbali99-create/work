import "server-only";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** LOCAL = running on your own computer (npm run local). Enables "This computer only" files. */
export const LOCAL = process.env.IMPACT_LOCAL === "1";
export const DATA_DIR = path.resolve(process.env.DATA_DIR || "./data");

type Row = Record<string, unknown>;
export type Q = <T = Row>(sql: string, params?: unknown[]) => Promise<T[]>;
type Engine = { q: Q; exec: (sql: string) => Promise<void>; tx: <T>(fn: (q: Q) => Promise<T>) => Promise<T> };

const MIGRATIONS = [
  `CREATE TABLE users (
     id text PRIMARY KEY, email text NOT NULL UNIQUE, name text NOT NULL, role text NOT NULL CHECK (role IN ('admin','manager')),
     password_hash text NOT NULL, active boolean NOT NULL DEFAULT true, last_login timestamptz, created_at timestamptz NOT NULL DEFAULT now());
   CREATE TABLE sessions (id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
   CREATE TABLE attempts (key text NOT NULL, at timestamptz NOT NULL DEFAULT now());
   CREATE INDEX attempts_key ON attempts(key, at);
   CREATE TABLE settings (key text PRIMARY KEY, value jsonb NOT NULL);
   CREATE TABLE years (year integer PRIMARY KEY, visible boolean NOT NULL DEFAULT true, data jsonb NOT NULL);
   CREATE TABLE records (
     id text PRIMARY KEY, type text NOT NULL, year integer REFERENCES years(year) ON DELETE RESTRICT, title text NOT NULL, data jsonb NOT NULL DEFAULT '{}',
     position integer NOT NULL DEFAULT 0, visible boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz);
   CREATE INDEX records_type ON records(type, year);
   CREATE TABLE links (a text NOT NULL REFERENCES records(id) ON DELETE CASCADE, b text NOT NULL REFERENCES records(id) ON DELETE CASCADE, PRIMARY KEY (a, b), CHECK (a COLLATE "C" < b COLLATE "C"));
   CREATE TABLE files (
     id text PRIMARY KEY, record_id text REFERENCES records(id) ON DELETE CASCADE, slot text NOT NULL, name text NOT NULL, kind text NOT NULL, mime text NOT NULL,
     size double precision NOT NULL, key text NOT NULL, view_key text, width integer, height integer, caption text NOT NULL DEFAULT '',
     access text NOT NULL DEFAULT 'private' CHECK (access IN ('private','manager','local')), position integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
   CREATE INDEX files_record ON files(record_id);`,
];

async function open(): Promise<Engine> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5 });
    const run = async (sql: string, params?: unknown[]) => (await pool.query(sql, params)).rows;
    return {
      q: run as Q,
      exec: async (sql) => void (await pool.query(sql)),
      tx: async (fn) => {
        const c = await pool.connect();
        try {
          await c.query("BEGIN");
          const out = await fn((async (sql, params) => (await c.query(sql, params)).rows) as Q);
          await c.query("COMMIT");
          return out;
        } catch (e) {
          await c.query("ROLLBACK");
          throw e;
        } finally {
          c.release();
        }
      },
    };
  }
  if (process.env.VERCEL) throw new Error("DATABASE_URL is not set. A hosted installation needs a PostgreSQL database.");
  const { PGlite } = await import("@electric-sql/pglite");
  mkdirSync(DATA_DIR, { recursive: true });
  const lite = await PGlite.create(path.join(DATA_DIR, "database"));
  return {
    q: (async (sql, params) => (await lite.query(sql, params as unknown[])).rows) as Q,
    exec: async (sql) => void (await lite.exec(sql)),
    tx: (fn) => lite.transaction((t) => fn((async (sql, params) => (await t.query(sql, params as unknown[])).rows) as Q)) as never,
  };
}

async function start(): Promise<Engine> {
  const db = await open();
  await db.exec("CREATE TABLE IF NOT EXISTS migrations (id integer PRIMARY KEY)");
  for (let i = 0; i < MIGRATIONS.length; i++) {
    await db.tx(async (q) => {
      await q("LOCK TABLE migrations IN EXCLUSIVE MODE"); // two servers starting together must not both migrate
      if ((await q("SELECT 1 FROM migrations WHERE id = $1", [i])).length) return;
      for (const statement of MIGRATIONS[i].split(/;\s*(?:\n|$)/)) if (statement.trim()) await q(statement);
      await q("INSERT INTO migrations VALUES ($1)", [i]);
    });
  }
  // Private starter content, never committed to GitHub: private/content.json is loaded once into an empty platform.
  const file = path.resolve("private/content.json");
  if (!process.env.IMPACT_NO_STARTER && existsSync(file) && !(await db.q("SELECT 1 FROM years LIMIT 1")).length) {
    const { importContent, backupSchema } = await import("./backup-core");
    await db.tx((q) => importContent(q, backupSchema.parse(JSON.parse(readFileSync(file, "utf8"))), "replace"));
  }
  return db;
}

const g = globalThis as unknown as { __impactDb?: Promise<Engine> };
function engine() {
  g.__impactDb ??= start().catch((e) => {
    g.__impactDb = undefined;
    throw e;
  });
  return g.__impactDb;
}
export const q: Q = async (sql, params) => (await engine()).q(sql, params);
export const tx = async <T>(fn: (q: Q) => Promise<T>) => (await engine()).tx(fn);
