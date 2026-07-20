import { Pool as PgPool } from "pg";
import { drizzle as drizzleNodePg } from "drizzle-orm/node-postgres";
import { Pool as NeonPool, neonConfig } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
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
 * Two-driver strategy:
 *
 *  - LOCAL DEV (host is localhost): keep `pg` (node-postgres) over raw TCP.
 *    Vanilla local Postgres doesn't speak Neon's WebSocket protocol, so the
 *    neon driver cannot connect to it. Node.js handles long-lived TCP sockets
 *    fine, so this branch is safe — and it NEVER runs on Cloudflare Workers
 *    (Workers can't reach `localhost`).
 *
 *  - PRODUCTION on Cloudflare Workers (managed Neon): use
 *    `@neondatabase/serverless` over WebSocket. The previous `pg` Pool was
 *    cached on `globalThis` and its `node:net` Sockets leaked reads across
 *    Worker requests, triggering Cloudflare's "cross-request promise
 *    resolution" cancellation. The neon driver's WebSocket lifecycle is
 *    bounded per request, so it's Workers-safe AND still supports
 *    `db.transaction()` (unlike the HTTP-only `neon()` client).
 */
const host = parseHost(connectionString);
const isLocal = host !== null && isLocalHost(host);

/**
 * Local Postgres has no SSL. `pg` reads `sslmode` straight from the
 * connection string and it wins over an explicit `ssl` option, so we
 * strip the param for local hosts.
 */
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
// Branches at module load; `connectionString` is narrowed to `string` here
// by the early throw above, so no non-null assertions are needed at the
// call sites below.
//
// Both drizzle adapters share the same query-builder surface
// (`select`/`insert`/`update`/`delete`/`transaction`), so typing `db` as
// the node-postgres variant and casting the neon variant keeps consumer
// types stable while the runtime uses the correct Workers-safe driver.
type DbInstance = ReturnType<typeof drizzleNodePg<typeof schema>>;
let db: DbInstance;

if (isLocal) {
  // LOCAL DEV: `pg` over TCP. Node.js owns the sockets — no cross-request
  // hazard because each Node process serves one request pool natively.
  const globalForDb = globalThis as unknown as { _pgPool?: PgPool };
  const pool =
    globalForDb._pgPool ?? new PgPool(buildLocalPgConfig(connectionString));
  if (process.env.NODE_ENV !== "production") globalForDb._pgPool = pool;
  db = drizzleNodePg(pool, { schema });
} else {
  // PRODUCTION on Cloudflare Workers: Neon over WebSocket. Modern Workers
  // expose a global `WebSocket`; wire it through explicitly so the neon
  // driver doesn't try to lazy-require the `ws` npm package (which isn't
  // bundled). This is the official Neon-on-Workers setup.
  if (typeof WebSocket !== "undefined") {
    neonConfig.webSocketConstructor = WebSocket;
  }
  // Safe to cache: the neon Pool's underlying WebSockets are bounded to
  // the request that issued each query, so reusing the Pool across Worker
  // invocations does NOT leak Promises across requests.
  const globalForNeon = globalThis as unknown as { _neonPool?: NeonPool };
  const pool =
    globalForNeon._neonPool ?? new NeonPool({ connectionString });
  if (process.env.NODE_ENV !== "production") globalForNeon._neonPool = pool;
  db = drizzleNeon(pool, { schema }) as unknown as DbInstance;
}

export { db, schema };
export type DB = typeof db;
