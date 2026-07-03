import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig } from "@/db/schema";

export type SiteConfigRow = typeof siteConfig.$inferSelect;

const DEFAULTS = {
  id: 1 as const,
  featuredProducts: [] as string[],
  featuredPromos: [] as string[],
  heroBanners: [] as { image: string; title?: string; href?: string }[],
  sectionProducts: [] as string[],
  sectionPromos: [] as string[],
  featuredBlogs: [] as string[],
  productFilters: [] as { label: string; type: "label" | "promo"; value: string }[],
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
