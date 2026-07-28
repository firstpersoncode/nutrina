import createMiddleware from 'next-intl/middleware';
import { Redis } from '@upstash/redis';
import type { NextRequest } from 'next/server';
import { routing } from '@/app/(customer-facing)/i18n/routing';
import { SUPPORTED_LOCALES } from '@/app/(customer-facing)/lib/i18n';

// The middleware must reflect the admin-chosen default language (stored in
// site_config, cached in Redis under this key — see lib/cache.ts). We read it
// per-request so `as-needed` (no prefix for the default locale) honors the
// runtime configuration. On any failure we fall back to 'en'.
const SITE_CONFIG_CACHE_KEY = 'nutrina:cache:site-config:global';

const SUPPORTED = new Set(SUPPORTED_LOCALES.map((l) => l.code));

let redis: Redis | null = null;
function getRedis(): Redis | null {
  if (!process.env.REDIS_URL || !process.env.REDIS_TOKEN) return null;
  if (!redis) {
    redis = new Redis({
      url: process.env.REDIS_URL,
      token: process.env.REDIS_TOKEN,
      enableTelemetry: false,
    });
  }
  return redis;
}

async function getDefaultLocale(): Promise<string> {
  try {
    const r = getRedis();
    if (!r) return 'en';
    const raw = (await r.get(SITE_CONFIG_CACHE_KEY)) as string | null;
    if (!raw) return 'en';
    const config = JSON.parse(raw) as {
      defaultLanguage?: string;
      languages?: string[];
    };
    const def = config.defaultLanguage;
    if (def && SUPPORTED.has(def)) return def;
    return 'en';
  } catch {
    return 'en';
  }
}

export default async function middleware(req: NextRequest) {
  const defaultLocale = await getDefaultLocale();
  const intlMiddleware = createMiddleware({
    ...routing,
    defaultLocale,
  });
  return intlMiddleware(req);
}

export const config = {
  // Match all pathnames except API, Next internals, dotted files, and the
  // operational / delivery dashboards + their APIs.
  matcher: [
    '/((?!api|_next|_vercel|admin|courier|.*\\..*).*)',
  ],
};
