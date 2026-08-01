import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminConfig } from "@/db/schema";

/** Read-only: this module never writes `admin_config` — that's an admin
 * action (see the operational-dashboard's own copy of this repository).
 * Deliberately uncached (unlike `site-config`) — it's a single cheap
 * single-row lookup, and it also carries the google-sheets secret, which
 * must never be stale after a rotation. */
export async function getAdminConfig(): Promise<{
  googleSheetsClientEmail: string | null;
  googleSheetsPrivateKey: string | null;
  contactWhatsapp: string | null;
}> {
  const [row] = await db.select().from(adminConfig).where(eq(adminConfig.id, 1)).limit(1);
  return {
    googleSheetsClientEmail: row?.googleSheetsClientEmail ?? null,
    googleSheetsPrivateKey: row?.googleSheetsPrivateKey ?? null,
    contactWhatsapp: row?.contactWhatsapp ?? null,
  };
}
