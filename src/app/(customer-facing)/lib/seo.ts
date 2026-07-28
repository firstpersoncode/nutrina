import 'server-only';
import type { Metadata } from 'next';
import { env } from '@/app/(customer-facing)/lib/env';

/**
 * SEO URL helpers for the as-needed locale-prefix routing.
 * Default-locale URLs have no prefix (e.g. `/products`); other locales are
 * prefixed (e.g. `/id/products`).
 */

/** Build the URL path for a given locale (default locale has no prefix). */
export function urlPathForLocale(
  path: string,
  locale: string,
  defaultLocale: string,
): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return locale === defaultLocale ? clean : `/${locale}${clean}`;
}

/** Full absolute URL for a path in a specific locale. */
export function absoluteUrlForLocale(
  path: string,
  locale: string,
  defaultLocale: string,
): string {
  return `${env.appUrl()}${urlPathForLocale(path, locale, defaultLocale)}`;
}

/**
 * Build `{ locale: url }` hreflang alternates for a content path, including an
 * `x-default` entry pointing to the default-locale version. Used by
 * `metadata.alternates.languages` to emit `<link rel="alternate" hreflang>`.
 */
export function localeAlternates(
  path: string,
  locales: string[],
  defaultLocale: string,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of locales) {
    out[l] = absoluteUrlForLocale(path, l, defaultLocale);
  }
  out['x-default'] = absoluteUrlForLocale(path, defaultLocale, defaultLocale);
  return out;
}

/**
 * Shared `generateMetadata` builder for a single locale-resolved content
 * entity (product/blog/promo/page/feature). Fills title/description/keywords
 * from the entity's already locale-resolved fields, and adds the canonical +
 * hreflang alternates and Open Graph block every entity page was missing.
 */
export function buildEntityMetadata(input: {
  path: string;
  locale: string;
  defaultLocale: string;
  languages: string[];
  title: string;
  description?: string | null;
  keywords?: string[] | null;
  ogType?: 'website' | 'article';
  siteName?: string;
}): Metadata {
  const {
    path,
    locale,
    defaultLocale,
    languages,
    title,
    description,
    keywords,
    ogType = 'website',
    siteName,
  } = input;
  const description_ = description ?? undefined;

  return {
    title,
    description: description_,
    keywords: keywords && keywords.length > 0 ? keywords : undefined,
    alternates: {
      canonical: urlPathForLocale(path, locale, defaultLocale),
      languages: localeAlternates(path, languages, defaultLocale),
    },
    openGraph: {
      title,
      description: description_,
      type: ogType,
      url: absoluteUrlForLocale(path, locale, defaultLocale),
      locale,
      siteName,
    },
  };
}
