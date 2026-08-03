import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { configs, CONFIG_KEYS, type AdminConfigValue } from "@/db/schema";

/** Read-only: this module never writes `admin_config` — that's an admin
 * action (see the operational-dashboard's own copy of this repository).
 * Deliberately uncached (unlike `site-config`) — it's a single cheap
 * single-row lookup, and it also carries the google-sheets secret, which
 * must never be stale after a rotation. */
export async function getAdminConfig(): Promise<AdminConfigValue> {
  const [row] = await db
    .select()
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.adminConfig))
    .limit(1);
  const value = row?.value as AdminConfigValue | undefined;
  return {
    googleSheetsClientEmail: value?.googleSheetsClientEmail ?? null,
    googleSheetsPrivateKey: value?.googleSheetsPrivateKey ?? null,
    contactWhatsapp: value?.contactWhatsapp ?? null,
  };
}
