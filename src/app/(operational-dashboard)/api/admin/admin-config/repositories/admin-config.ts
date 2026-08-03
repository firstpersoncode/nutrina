import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminConfigDefaults, configs, CONFIG_KEYS, type AdminConfigValue } from "@/db/schema";

export type AdminConfigRow = AdminConfigValue & { updatedAt: Date };

/** Read the singleton admin config, creating a default row if missing. */
export async function getAdminConfig(): Promise<AdminConfigRow> {
  const [row] = await db
    .select()
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.adminConfig))
    .limit(1);
  if (row) return { ...adminConfigDefaults, ...(row.value as AdminConfigValue), updatedAt: row.updatedAt };

  const [created] = await db
    .insert(configs)
    .values({ key: CONFIG_KEYS.adminConfig, value: adminConfigDefaults })
    .onConflictDoNothing({ target: configs.key })
    .returning();
  if (created) {
    return { ...adminConfigDefaults, ...(created.value as AdminConfigValue), updatedAt: created.updatedAt };
  }

  const [existing] = await db
    .select()
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.adminConfig))
    .limit(1);
  return { ...adminConfigDefaults, ...(existing.value as AdminConfigValue), updatedAt: existing.updatedAt };
}

export async function updateAdminConfig(
  patch: Partial<AdminConfigValue>,
): Promise<AdminConfigRow> {
  const current = await getAdminConfig();
  const { updatedAt: _updatedAt, ...currentValue } = current;
  const nextValue: AdminConfigValue = { ...currentValue, ...patch };

  const [row] = await db
    .update(configs)
    .set({ value: nextValue, updatedAt: new Date() })
    .where(eq(configs.key, CONFIG_KEYS.adminConfig))
    .returning();
  return { ...(row.value as AdminConfigValue), updatedAt: row.updatedAt };
}
