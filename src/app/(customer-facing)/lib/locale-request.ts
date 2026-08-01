import 'server-only';
import type { NextRequest } from 'next/server';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/repositories/site-config';
import { SUPPORTED_LOCALES } from '@/app/(customer-facing)/lib/i18n';

const SUPPORTED = new Set(SUPPORTED_LOCALES.map((l) => l.code));

/**
 * Read the locale from the `?locale=` query param (sent by client hooks via
 * `useLocale()`) and the default locale from the site config. Falls back to
 * the configured default language when the param is missing or unsupported.
 */
export async function getLocaleFromRequest(
  req: NextRequest,
): Promise<{ locale: string; defaultLocale: string }> {
  const param = req.nextUrl.searchParams.get('locale');
  const { defaultLanguage } = await getSiteConfig();
  const locale = param && SUPPORTED.has(param) ? param : defaultLanguage;
  return { locale, defaultLocale: defaultLanguage };
}
