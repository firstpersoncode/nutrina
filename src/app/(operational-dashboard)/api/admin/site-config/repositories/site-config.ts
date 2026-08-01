import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  blogs,
  features,
  pages,
  products,
  promos,
  siteConfig,
} from "@/db/schema";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";

export type SiteConfigRow = typeof siteConfig.$inferSelect;

const DEFAULTS = {
  id: 1 as const,
  companyName: "Nutrina",
  logo: null as string | null,
  navigations: [] as { label: string; href: string; children?: { label: string; href: string }[] }[],
  footerLinks: [] as { title: string; links: { label: string; href: string }[] }[],
  footerText: null as string | null,
  languages: ["en", "id"] as string[],
  defaultLanguage: "en" as string,
};

const CONTENT_TABLES = [
  { table: pages, name: "pages" },
  { table: features, name: "features" },
  { table: blogs, name: "blogs" },
  { table: products, name: "products" },
  { table: promos, name: "promos" },
] as const;

const BASE_KEYS = [
  "title",
  "description",
  "metaTitle",
  "metaDescription",
  "metaTags",
  "content",
] as const;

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
  const current = await getSiteConfig();

  const oldDefault = current.defaultLanguage;
  const newDefault = patch.defaultLanguage ?? oldDefault;

  // When the default language changes, relabel every content entity so the
  // base columns keep representing the (new) default language and the old
  // default's content moves into `translations[oldDefault]`.
  if (newDefault !== oldDefault) {
    await db.transaction(async (tx) => {
      for (const { table } of CONTENT_TABLES) {
        const t = table as unknown as typeof products;
        const rows = await tx.select().from(t);
        for (const row of rows) {
          const oldBase: Record<string, unknown> = {};
          for (const k of BASE_KEYS) {
            oldBase[k] = (row as Record<string, unknown>)[k];
          }
          const oldTranslations = ((row as Record<string, unknown>).translations ??
            {}) as ContentTranslations;
          const nextTranslations: ContentTranslations = { ...oldTranslations };
          if (oldTranslations[newDefault]) {
            const newBase = oldTranslations[newDefault];
            nextTranslations[oldDefault] = oldBase as never;
            delete nextTranslations[newDefault];
            await tx
              .update(t)
              .set({
                title: (newBase.title ?? oldBase.title) as never,
                description: (newBase.description ?? oldBase.description) as never,
                metaTitle: (newBase.metaTitle ?? oldBase.metaTitle) as never,
                metaDescription:
                  (newBase.metaDescription ?? oldBase.metaDescription) as never,
                metaTags: (newBase.metaTags ?? oldBase.metaTags) as never,
                content: (newBase.content ?? oldBase.content) as never,
                translations: nextTranslations,
              })
              .where(eq(t.id, row.id));
          } else {
            // No new-default content authored yet: keep base as-is (now labeled
            // newDefault) and preserve the old default content under oldDefault.
            nextTranslations[oldDefault] = oldBase as never;
            await tx
              .update(t)
              .set({ translations: nextTranslations })
              .where(eq(t.id, row.id));
          }
        }
      }
    });
  }

  await getSiteConfig();
  const [row] = await db
    .update(siteConfig)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(siteConfig.id, 1))
    .returning();
  return row;
}
