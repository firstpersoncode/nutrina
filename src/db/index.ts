import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// Reuse a single pool across hot reloads / serverless invocations.
const globalForDb = globalThis as unknown as { _pgPool?: Pool };

function isLocalHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

/**
 * Local Postgres has no SSL. pg reads `sslmode` straight from the connection
 * string and it wins over an explicit `ssl` option, so we strip the param for
 * local hosts. Managed providers (Neon/RDS) keep SSL on.
 */
function buildPoolConfig(cs: string) {
  let url: URL | null = null;
  try {
    url = new URL(cs);
  } catch {
    return { connectionString: cs };
  }

  if (isLocalHost(url.hostname)) {
    url.searchParams.delete("sslmode");
    url.searchParams.delete("ssl");
    return { connectionString: url.toString(), ssl: false as const };
  }

  const managed =
    /sslmode=require/.test(cs) ||
    /neon\.tech|amazonaws\.com/.test(url.hostname);
  return {
    connectionString: cs,
    ssl: managed ? { rejectUnauthorized: false } : (false as const),
  };
}

const pool = globalForDb._pgPool ?? new Pool(buildPoolConfig(connectionString));

if (process.env.NODE_ENV !== "production") globalForDb._pgPool = pool;

export const db = drizzle(pool, { schema });
export { schema };
export type DB = typeof db;
