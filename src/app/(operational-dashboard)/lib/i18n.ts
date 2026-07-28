import { z } from "zod";

/**
 * Operational-dashboard i18n primitives.
 *
 * The dashboard does NOT use next-intl — it only *manages* multilingual
 * content (persisting per-locale overrides to the DB). Everything here is
 * therefore authoring-side: the locale list shown in the editor dropdown,
 * the locale-code pattern used by write schemas, display labels, and the
 * Zod schemas that validate translation payloads.
 */

/** Common ISO 639-1 locale codes offered in the dashboard dropdown. */
export const SUPPORTED_LOCALES: { code: string; name: string }[] = [
  { code: "en", name: "English" },
  { code: "id", name: "Indonesian (Bahasa)" },
  { code: "ms", name: "Malay" },
  { code: "zh", name: "Chinese" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "ar", name: "Arabic" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "th", name: "Thai" },
  { code: "vi", name: "Vietnamese" },
  { code: "nl", name: "Dutch" },
];

export const LOCALE_CODE_PATTERN = /^[a-z]{2}(-[A-Za-z0-9]+)?$/;

/** Display name for a locale code (name when known, else the code). */
export function localeLabel(code: string): string {
  return SUPPORTED_LOCALES.find((l) => l.code === code)?.name ?? code;
}

// Re-export the stored translation shapes for callers that type state/inputs.
export type {
  ContentTranslations,
  ContentTranslationFields,
  SiteConfigTranslations,
  SiteConfigTranslationFields,
} from "@/db/schema";

// --- Zod write schemas -----------------------------------------------------

/** A single non-default locale override for a content entity. */
export const contentTranslationSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaTags: z.array(z.string()).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
});

/** `{ locale: Partial<content fields> }` map for a content entity. */
export const contentTranslationsSchema = z
  .record(z.string().regex(LOCALE_CODE_PATTERN), contentTranslationSchema)
  .default({});

/** A single non-default locale override for site config. */
export const siteConfigTranslationSchema = z.object({
  companyName: z.string().optional(),
  footerText: z.string().nullable().optional(),
  navigations: z
    .array(
      z.object({
        label: z.string(),
        href: z.string(),
        children: z
          .array(z.object({ label: z.string(), href: z.string() }))
          .optional(),
      }),
    )
    .optional(),
  footerLinks: z
    .array(
      z.object({
        title: z.string(),
        links: z.array(z.object({ label: z.string(), href: z.string() })),
      }),
    )
    .optional(),
});
