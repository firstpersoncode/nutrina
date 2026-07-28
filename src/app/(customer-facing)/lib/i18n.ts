/**
 * Customer-facing i18n primitives (client-safe — no server-only imports).
 *
 * The storefront uses next-intl for routing/UI messages and resolves
 * per-locale *content* from the DB at read time. This module owns the
 * locale list accepted by routing, display labels, and the pure fallback
 * resolution helpers that merge a locale's translation overrides over the
 * default-language base columns. The async `resolveFields` helper that
 * reads the admin-configured default locale lives in `lib/i18n-server.ts`
 * (it imports the server-only site-config service).
 */
import type {
  ContentTranslations,
  ContentTranslationFields,
  SiteConfigTranslations,
  SiteConfigTranslationFields,
} from '@/db/schema';

/** Common ISO 639-1 locale codes accepted by routing. */
export const SUPPORTED_LOCALES: { code: string; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'id', name: 'Indonesian (Bahasa)' },
  { code: 'ms', name: 'Malay' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ar', name: 'Arabic' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'th', name: 'Thai' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'nl', name: 'Dutch' },
];

/** Display name for a locale code (name when known, else the code). */
export function localeLabel(code: string): string {
  return SUPPORTED_LOCALES.find((l) => l.code === code)?.name ?? code;
}

/** Locale resolution result for a content entity. */
export interface ResolvedContent<TFields> {
  locale: string;
  fields: TFields;
  /** True when the resolved fields came entirely from the default columns. */
  isDefault: boolean;
}

/**
 * Resolve the effective translatable fields for a content entity in the
 * requested locale. The default locale returns the base columns verbatim;
 * non-default locales merge base columns (fallback) with the locale's
 * partial overrides (override wins for any present, non-empty field).
 */
export function resolveContent<TBase extends ContentTranslationFields>(
  base: TBase,
  translations: ContentTranslations | null | undefined,
  locale: string,
  defaultLocale: string,
): ResolvedContent<TBase> {
  if (locale === defaultLocale || !translations || !translations[locale]) {
    return { locale: defaultLocale, fields: base, isDefault: true };
  }
  const overrides = translations[locale];
  const merged: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(overrides)) {
    if (v === undefined) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    if (v === '' || v === null) continue;
    merged[k] = v;
  }
  return { locale, fields: merged as TBase, isDefault: false };
}

/** Resolve site-config chrome (company name, footer text, nav, footer links) for a locale. */
export function resolveSiteConfig<T extends SiteConfigTranslationFields>(
  base: T,
  translations: SiteConfigTranslations | null | undefined,
  locale: string,
  defaultLocale: string,
): SiteConfigTranslationFields {
  if (locale === defaultLocale || !translations || !translations[locale]) {
    return base;
  }
  const o = translations[locale];
  const pick = <K extends keyof SiteConfigTranslationFields>(
    k: K,
  ): SiteConfigTranslationFields[K] =>
    o[k] != null && o[k] !== '' ? o[k] : base[k];
  return {
    companyName: pick('companyName') ?? base.companyName,
    footerText: pick('footerText') ?? base.footerText ?? null,
    navigations: pick('navigations') ?? base.navigations,
    footerLinks: pick('footerLinks') ?? base.footerLinks,
  };
}
