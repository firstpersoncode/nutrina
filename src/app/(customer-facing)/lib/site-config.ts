import "server-only";
import { withCache } from "@/app/(customer-facing)/lib/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig } from "@/db/schema";

export type SiteConfigRow = typeof siteConfig.$inferSelect;

// Customer-facing read of the admin-configured site content (shared table).
// Cached in Redis via withCache; invalidated when site_config writes are detected.
export const getSiteConfig = withCache(
  "customer:site-config",
  async (): Promise<SiteConfigRow> => {
    const [row] = await db.select().from(siteConfig).where(eq(siteConfig.id, 1)).limit(1);
    if (row) return row;
    // Not yet initialized by admin — return an empty default (no writes here).
    return {
      id: 1,
      featuredProducts: [],
      featuredPromos: [],
      heroBanners: [],
      sectionProducts: [],
      sectionPromos: [],
      featuredBlogs: [],
      productFilters: [],
      updatedAt: new Date(),
    } as SiteConfigRow;
  },
);
