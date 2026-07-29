import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminConfig } from "@/db/schema";

export type AdminConfigRow = typeof adminConfig.$inferSelect;

const DEFAULTS = {
  id: 1 as const,
  googleSheetsClientEmail: null as string | null,
  googleSheetsPrivateKey: null as string | null,
  contactWhatsapp: null as string | null,
};

/** Read the singleton admin config, creating a default row if missing. */
export async function getAdminConfig(): Promise<AdminConfigRow> {
  const [row] = await db.select().from(adminConfig).where(eq(adminConfig.id, 1)).limit(1);
  if (row) return row;

  const [created] = await db
    .insert(adminConfig)
    .values(DEFAULTS)
    .onConflictDoNothing({ target: adminConfig.id })
    .returning();
  if (created) return created;

  const [existing] = await db.select().from(adminConfig).where(eq(adminConfig.id, 1)).limit(1);
  return existing;
}

export async function updateAdminConfig(
  patch: Partial<Omit<AdminConfigRow, "id" | "updatedAt">>,
): Promise<AdminConfigRow> {
  await getAdminConfig();
  const [row] = await db
    .update(adminConfig)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(adminConfig.id, 1))
    .returning();
  return row;
}
