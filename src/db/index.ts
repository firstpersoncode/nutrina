import { Pool as PgPool } from "pg";
import { drizzle as drizzleNodePg } from "drizzle-orm/node-postgres";
import { neon, Pool as NeonPool } from "@neondatabase/serverless";
import { drizzle as drizzleNeonHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleNeonWs } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

function isLocalHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function parseHost(cs: string): string | null {
  try {
    return new URL(cs).hostname;
  } catch {
    return null;
  }
}

/**
 * Three-driver strategy:
 *
 *  - LOCAL DEV (host is localhost): `pg` over TCP. Vanilla local Postgres
 *    doesn't speak Neon's protocol, so the neon drivers can't connect.
 *    Node.js handles TCP sockets fine; this branch never runs on Workers.
 *
 *  - PRODUCTION on Workers — READS/WRITES: `neon()` HTTP client via
 *    `drizzle-orm/neon-http`. Each query is a stateless `fetch()` call —
 *    zero persistent connections, zero idle WebSockets, fully Workers-safe.
 *    This replaced a cached neon WebSocket Pool whose idle connections
 *    leaked Promise rejections across Worker request boundaries (pg's
 *    Query.handleError → callback firing in a different request context).
 *
 *  - PRODUCTION on Workers — TRANSACTIONS: `withTransaction()` creates a
 *    TEMPORARY neon WebSocket Pool, runs the transaction, then immediately
 *    calls `pool.end()` to close all WebSockets before returning. No idle
 *    connections survive past the request, so no cross-request leaks.
 *    Used by the 3 interactive `db.transaction()` call sites that need
 *    results from prior queries within the same atomic block.
 */
const host = parseHost(connectionString);
const isLocal = host !== null && isLocalHost(host);

function buildLocalPgConfig(cs: string) {
  let url: URL | null = null;
  try {
    url = new URL(cs);
  } catch {
    return { connectionString: cs, ssl: false as const };
  }
  url.searchParams.delete("sslmode");
  url.searchParams.delete("ssl");
  return { connectionString: url.toString(), ssl: false as const };
}

// --- DB instance construction ---------------------------------------------
// Both drizzle adapters share the same query-builder surface
// (`select`/`insert`/`update`/`delete`), so typing `db` as the
// node-postgres variant and casting the neon variant keeps consumer
// types stable while the runtime uses the correct Workers-safe driver.
type DbInstance = ReturnType<typeof drizzleNodePg<typeof schema>>;
let db: DbInstance;

if (isLocal) {
  const globalForDb = globalThis as unknown as { _pgPool?: PgPool };
  const pool =
    globalForDb._pgPool ?? new PgPool(buildLocalPgConfig(connectionString));
  if (process.env.NODE_ENV !== "production") globalForDb._pgPool = pool;
  db = drizzleNodePg(pool, { schema });
} else {
  // Workers: neon HTTP client. Stateless fetch() per query — no
  // persistent connections to leak across request boundaries.
  const sql = neon(connectionString);
  db = drizzleNeonHttp(sql, { schema }) as unknown as DbInstance;
}

export { db, schema };
export type DB = typeof db;

// --- Transaction helper ---------------------------------------------------
// The neon-http driver does not support interactive transactions
// (`db.transaction()` throws). This helper bridges that gap by creating a
// short-lived WebSocket Pool for the duration of the transaction only.
//
// The Pool is created with `max: 1` and destroyed in `finally` via
// `pool.end()`, which closes all WebSocket connections before the
// function returns. No idle connections survive past the call, so there
// are no stale WebSockets to fire error callbacks across the next
// request's context.

type TransactionClient = Parameters<Parameters<DbInstance["transaction"]>[0]>[0];

export async function withTransaction<T>(
  fn: (tx: TransactionClient) => Promise<T>,
): Promise<T> {
  if (isLocal) {
    // Local dev: the pg-backed db supports transactions natively.
    return db.transaction(fn);
  }

  // Workers: create a temporary WebSocket Pool, run the transaction,
  // then immediately close all connections.
  const pool = new NeonPool({ connectionString, max: 1 });
  try {
    const wsDb = drizzleNeonWs(pool, { schema });
    return (await wsDb.transaction(
      fn as Parameters<typeof wsDb.transaction>[0],
    )) as T;
  } finally {
    await pool.end();
  }
}
