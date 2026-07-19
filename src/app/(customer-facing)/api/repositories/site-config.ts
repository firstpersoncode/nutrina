import "server-only";
import { withCache } from "@/app/(customer-facing)/lib/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig } from "@/db/schema";

export type SiteConfigRow = typeof siteConfig.$inferSelect;

export const getSiteConfig = withCache(
  "customer:site-config",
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
      updatedAt: new Date(),
    } as SiteConfigRow;
  },
);
