import "dotenv/config";
import { defineConfig } from "drizzle-kit";

/**
 * Local Postgres has no SSL; strip sslmode so drizzle-kit (which honors the
 * connection string) doesn't force an SSL handshake. Managed URLs pass through.
 */
function normalizeUrl(cs: string): string {
  try {
    const url = new URL(cs);
    if (["localhost", "127.0.0.1", "::1"].includes(url.hostname)) {
      url.searchParams.delete("sslmode");
      url.searchParams.delete("ssl");
      return url.toString();
    }
  } catch {
    /* ignore */
  }
  return cs;
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: normalizeUrl(process.env.DATABASE_URL!),
  },
  verbose: true,
  strict: true,
});
