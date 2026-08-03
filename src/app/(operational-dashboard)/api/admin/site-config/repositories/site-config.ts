import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  blogs,
  configs,
  CONFIG_KEYS,
  features,
  pages,
  products,
  promos,
  siteConfigDefaults,
  type SiteConfigValue,
} from "@/db/schema";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";

export type SiteConfigRow = SiteConfigValue & { updatedAt: Date };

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
  const [row] = await db
    .select()
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.siteConfig))
    .limit(1);
  if (row) return { ...siteConfigDefaults, ...(row.value as SiteConfigValue), updatedAt: row.updatedAt };

  const [created] = await db
    .insert(configs)
    .values({ key: CONFIG_KEYS.siteConfig, value: siteConfigDefaults })
    .onConflictDoNothing({ target: configs.key })
    .returning();
  if (created) {
    return { ...siteConfigDefaults, ...(created.value as SiteConfigValue), updatedAt: created.updatedAt };
  }

  const [existing] = await db
    .select()
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.siteConfig))
    .limit(1);
  return { ...siteConfigDefaults, ...(existing.value as SiteConfigValue), updatedAt: existing.updatedAt };
}

export async function updateSiteConfig(
  patch: Partial<SiteConfigValue>,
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

  const { updatedAt: _updatedAt, ...currentValue } = current;
  const nextValue: SiteConfigValue = { ...currentValue, ...patch };

  const [row] = await db
    .update(configs)
    .set({ value: nextValue, updatedAt: new Date() })
    .where(eq(configs.key, CONFIG_KEYS.siteConfig))
    .returning();
  return { ...(row.value as SiteConfigValue), updatedAt: row.updatedAt };
}
