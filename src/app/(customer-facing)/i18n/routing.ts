import { defineRouting } from 'next-intl/routing';
import { SUPPORTED_LOCALES } from '@/app/(customer-facing)/lib/i18n';

/**
 * Static, comprehensive locale list used for routing & validation. The
 * admin-configured `site_config.languages` controls which locales are
 * *offered* (switcher) and which translations exist; routing accepts any
 * supported locale so the middleware's default-locale logic (read from the
 * site config at runtime) stays decoupled from build-time config.
 */
export const routing = defineRouting({
  locales: SUPPORTED_LOCALES.map((l) => l.code),
  defaultLocale: 'en',
  localePrefix: { mode: 'as-needed' },
});
