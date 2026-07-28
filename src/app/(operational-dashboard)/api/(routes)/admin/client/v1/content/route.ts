import { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getSiteConfig, updateSiteConfig } from "@/app/(operational-dashboard)/api/repositories/site-config";
import { LOCALE_CODE_PATTERN } from "@/app/(operational-dashboard)/lib/i18n";

const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const navSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  children: z.array(linkSchema).default([]),
});

const footerColSchema = z.object({
  title: z.string().min(1),
  links: z.array(linkSchema).default([]),
});

const siteConfigTranslationSchema = z.object({
  companyName: z.string().optional(),
  footerText: z.string().nullable().optional(),
  navigations: z.array(navSchema).optional(),
  footerLinks: z.array(footerColSchema).optional(),
});

const updateSchema = z.object({
  companyName: z.string().min(1).optional(),
  logo: z.string().nullable().optional(),
  navigations: z.array(navSchema).optional(),
  footerLinks: z.array(footerColSchema).optional(),
  footerText: z.string().nullable().optional(),
  contactWhatsapp: z.string().nullable().optional(),
  languages: z.array(z.string().regex(LOCALE_CODE_PATTERN)).min(1).optional(),
  defaultLanguage: z.string().regex(LOCALE_CODE_PATTERN).optional(),
  translations: z.record(z.string(), siteConfigTranslationSchema).optional(),
}).superRefine((data, ctx) => {
  if (data.defaultLanguage && data.languages && !data.languages.includes(data.defaultLanguage)) {
    ctx.addIssue({
      code: "custom",
      message: "defaultLanguage must be one of languages",
      path: ["defaultLanguage"],
    });
  }
});

// GET /api/admin/client/v1/content — site config (level 0)
export async function GET() {
  return handle(async () => {
    await requireAdmin(0);
    return ok(await getSiteConfig());
  });
}

// PATCH /api/admin/client/v1/content — update site config
export async function PATCH(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const body = updateSchema.parse(await req.json());
    const current = await getSiteConfig();
    const row = await updateSiteConfig(body);

    // Invalidate the site-config cache (Next.js Data Cache).
    revalidateTag("site-config");

    // When the default language changed, the swap routine rewrote every
    // content entity's base columns + translations. The customer-facing repos
    // include `defaultLocale` in their cache-key hash, so old entries are
    // orphaned — but the Next.js Data Cache entries (tagged by entity, not
    // by locale) must be purged so the new resolved data is fetched.
    if (body.defaultLanguage && body.defaultLanguage !== current.defaultLanguage) {
      for (const tag of ["products", "pages", "blogs", "promos", "features"]) {
        revalidateTag(tag);
      }
    }

    return ok(row);
  });
}
