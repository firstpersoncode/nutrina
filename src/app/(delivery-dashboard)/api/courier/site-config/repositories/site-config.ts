import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { configs, CONFIG_KEYS, type SiteConfigValue } from "@/db/schema";

export async function getBranding(): Promise<{ companyName: string; logo: string | null }> {
  const [row] = await db
    .select({ value: configs.value })
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.siteConfig))
    .limit(1);
  const value = row?.value as SiteConfigValue | undefined;
  return { companyName: value?.companyName ?? "Nutrina", logo: value?.logo ?? null };
}
