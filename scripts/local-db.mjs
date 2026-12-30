/**
 * Optional local development database.
 *
 * Runs a real Postgres engine in-process (PGlite, Postgres compiled to WASM) and exposes it over the
 * Postgres wire protocol on a local TCP port, so the app's normal `pg` Pool / DATABASE_URL code path
 * works without installing or running a Postgres server.
 *
 * Production (Vercel + Neon) does not use this file: set DATABASE_URL to your Neon connection string.
 *
 *   node scripts/local-db.mjs            # listens on 127.0.0.1:55432 by default
 *   LOCAL_DB_PORT=5433 node scripts/local-db.mjs
 */
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const port = Number(process.env.LOCAL_DB_PORT || 55432);
const host = process.env.LOCAL_DB_HOST || "127.0.0.1";
const dataDir = resolve(process.env.LOCAL_DB_DIR || ".local/pglite-data");

await mkdir(dataDir, { recursive: true });
const db = await PGlite.create({ dataDir });
// Next.js opens one pool per route module (pages + API routes), so allow several
// sockets at once. PGlite queues queries on its single connection internally.
const server = new PGLiteSocketServer({ db, port, host, maxConnections: 8 });
await server.start();
console.log(`[local-db] Postgres (PGlite) listening on postgres://postgres@${host}:${port}/postgres`);
console.log(`[local-db] data directory: ${dataDir}`);

const stop = async () => {
  try {
    await server.stop();
    await db.close();
  } finally {
    process.exit(0);
  }
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
