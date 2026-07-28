import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig } from "@/db/schema";

export type SiteConfigRow = typeof siteConfig.$inferSelect;

export const getSiteConfig = cache(
  cacheKeys.siteConfig.get,
  cacheTtl.siteConfig,
  async (): Promise<SiteConfigRow> => {
    const [row] = await db.select().from(siteConfig).where(eq(siteConfig.id, 1)).limit(1);
    if (row) return row;
    return {
      id: 1,
      companyName: "Nutrina",
      logo: null,
      navigations: [],
      footerLinks: [],
      footerText: null,
      contactWhatsapp: null,
      languages: ["en", "id"],
      defaultLanguage: "en",
      translations: {},
      updatedAt: new Date(),
    } as SiteConfigRow;
  },
  [cacheTags.siteConfig],
);
