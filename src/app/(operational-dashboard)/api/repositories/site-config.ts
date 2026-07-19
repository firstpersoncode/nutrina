import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig } from "@/db/schema";

export type SiteConfigRow = typeof siteConfig.$inferSelect;

const DEFAULTS = {
  id: 1 as const,
  companyName: "Nutrina",
  logo: null as string | null,
  navigations: [] as { label: string; href: string; children?: { label: string; href: string }[] }[],
  footerLinks: [] as { title: string; links: { label: string; href: string }[] }[],
  footerText: null as string | null,
};

/** Read the singleton site config, creating a default row if missing. */
export async function getSiteConfig(): Promise<SiteConfigRow> {
  const [row] = await db.select().from(siteConfig).where(eq(siteConfig.id, 1)).limit(1);
  if (row) return row;

  const [created] = await db
    .insert(siteConfig)
    .values(DEFAULTS)
    .onConflictDoNothing({ target: siteConfig.id })
    .returning();
  if (created) return created;

  const [existing] = await db.select().from(siteConfig).where(eq(siteConfig.id, 1)).limit(1);
  return existing;
}

export async function updateSiteConfig(
  patch: Partial<Omit<SiteConfigRow, "id" | "createdAt" | "updatedAt">>,
): Promise<SiteConfigRow> {
  await getSiteConfig();
  const [row] = await db
    .update(siteConfig)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(siteConfig.id, 1))
    .returning();
  return row;
}
