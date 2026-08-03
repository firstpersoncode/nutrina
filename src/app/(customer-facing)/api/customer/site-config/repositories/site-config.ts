import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { configs, CONFIG_KEYS, siteConfigDefaults, type SiteConfigValue } from "@/db/schema";

export type SiteConfigRow = SiteConfigValue & { updatedAt: Date };

export const getSiteConfig = cache(
  cacheKeys.siteConfig.get,
  cacheTtl.siteConfig,
  async (): Promise<SiteConfigRow> => {
    const [row] = await db
      .select()
      .from(configs)
      .where(eq(configs.key, CONFIG_KEYS.siteConfig))
      .limit(1);
    if (!row) return { ...siteConfigDefaults, updatedAt: new Date() };
    return { ...siteConfigDefaults, ...(row.value as SiteConfigValue), updatedAt: row.updatedAt };
  },
  [cacheTags.siteConfig],
);
