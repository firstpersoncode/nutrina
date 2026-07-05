import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig } from "@/db/schema";

// Branding read (shared table) for the courier dashboard.
export async function getBranding(): Promise<{ companyName: string; logo: string | null }> {
  const [row] = await db
    .select({ companyName: siteConfig.companyName, logo: siteConfig.logo })
    .from(siteConfig)
    .where(eq(siteConfig.id, 1))
    .limit(1);
  return row ?? { companyName: "Nutrina", logo: null };
}
