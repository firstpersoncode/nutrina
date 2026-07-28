import 'server-only';
import type { ContentTranslations } from '@/db/schema';

/**
 * Generic translation resolution for content entity rows.
 *
 * Every translatable entity (products, pages, blogs, promos, features) has
 * the same set of translatable scalar/jsonb columns: `title`, `description`,
 * `metaTitle`, `metaDescription`, `metaTags`, `content`. The base columns
 * hold the **default language**; `translations` holds per-locale overrides.
 *
 * These utilities merge a locale's overrides onto the base row, skipping
 * empty/null/blank-array values so the caller falls back to the default
 * language for any field the translator left blank.
 */

/** The translatable column keys shared by all content entities. */
export const TRANSLATABLE_KEYS = [
  'title',
  'description',
  'metaTitle',
  'metaDescription',
  'metaTags',
  'content',
] as const;

/**
 * Resolve a single row's translatable fields for the requested locale.
 * Returns the row unchanged when the locale is the default, when no
 * `translations` exist, or when no override exists for the locale.
 */
export function resolveRowLocale<T extends Record<string, unknown>>(
  row: T,
  locale: string,
  defaultLocale: string,
): T {
  if (locale === defaultLocale) return row;
  const translations = row.translations as ContentTranslations | null | undefined;
  if (!translations) return row;
  const overrides = translations[locale];
  if (!overrides) return row;

  const resolved = { ...row };
  for (const key of TRANSLATABLE_KEYS) {
    const v = (overrides as Record<string, unknown>)[key];
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v) && v.length === 0) continue;
    (resolved as Record<string, unknown>)[key] = v;
  }
  return resolved;
}

/** Resolve an array of rows for the requested locale (no-op for default). */
export function resolveRowsLocale<T extends Record<string, unknown>>(
  rows: T[],
  locale: string,
  defaultLocale: string,
): T[] {
  if (locale === defaultLocale) return rows;
  return rows.map((r) => resolveRowLocale(r, locale, defaultLocale));
}
