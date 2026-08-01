/**
 * Server-only i18n helpers. Split from `lib/i18n.ts` because these read the
 * admin-configured default locale via the server-only site-config service,
 * which must never be imported into client components.
 */
import { getLocale } from 'next-intl/server';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/server';

/**
 * Returns `{ locale, defaultLocale }` for the current request.
 * `locale` comes from next-intl's request context (set by `setRequestLocale`
 * in the layout); `defaultLocale` comes from the admin-configured site config.
 * Used by server services to pass locale into repos (which hash it into their
 * cache keys so results are cached per-locale).
 */
export async function getLocaleContext(): Promise<{
  locale: string;
  defaultLocale: string;
}> {
  const locale = await getLocale();
  const { defaultLanguage } = await getSiteConfig();
  return { locale, defaultLocale: defaultLanguage };
}
