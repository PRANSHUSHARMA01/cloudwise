import { Pool } from "pg";
import { randomBytes } from "node:crypto";
import { estimate } from "./engine";
import type { Estimate, Workload } from "./types";

/**
 * Saved scenarios live in Postgres (Neon or Supabase free tier).
 * The app itself is stateless: nothing is kept in server memory or on disk.
 */
let pool: Pool | null = null;
let ready: Promise<void> | null = null;

export function dbConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

/** tests can inject a pg-compatible pool */
export function setPool(p: Pool | null) {
  pool = p;
  ready = null;
}

function getPool(): Pool {
  if (pool) return pool;
  if (!process.env.DATABASE_URL) throw new DbNotConfigured();
  pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 });
  return pool;
}

export class DbNotConfigured extends Error {
  constructor() {
    super("The database is not configured. Set DATABASE_URL in the environment variables.");
  }
}

async function init() {
  if (!ready) {
    ready = getPool()
      .query(
        `CREATE TABLE IF NOT EXISTS scenarios (
           id TEXT PRIMARY KEY,
           name TEXT NOT NULL,
           workload JSONB NOT NULL,
           result JSONB NOT NULL,
           created_at TIMESTAMPTZ NOT NULL DEFAULT now()
         )`
      )
      .then(() => undefined)
      .catch((e) => {
        ready = null;
        throw e;
      });
  }
  return ready;
}

export interface SavedScenario {
  id: string;
  name: string;
  workload: Workload;
  result: Estimate;
  created_at: string;
}

export async function saveScenario(name: string, workload: Workload): Promise<SavedScenario> {
  await init();
  const id = randomBytes(6).toString("base64url").slice(0, 8);
  const result = estimate(workload);
  const { rows } = await getPool().query(
    "INSERT INTO scenarios (id, name, workload, result) VALUES ($1, $2, $3, $4) RETURNING id, name, workload, result, created_at",
    [id, name.slice(0, 80), JSON.stringify(workload), JSON.stringify(result)]
  );
  return rows[0];
}

export async function getScenario(id: string): Promise<SavedScenario | null> {
  if (!/^[A-Za-z0-9_-]{4,16}$/.test(id)) return null;
  await init();
  const { rows } = await getPool().query("SELECT id, name, workload, result, created_at FROM scenarios WHERE id = $1", [id]);
  return rows[0] ?? null;
}

export async function listScenarios(limit = 50): Promise<Pick<SavedScenario, "id" | "name" | "created_at">[]> {
  await init();
  const { rows } = await getPool().query("SELECT id, name, created_at FROM scenarios ORDER BY created_at DESC LIMIT $1", [limit]);
  return rows;
}
