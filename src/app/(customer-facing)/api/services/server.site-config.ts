import { HANDLER_GET as _getSiteConfig } from '../(routes)/customer/server/v1/site-config/handler';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';

// Layer 2 — Next.js Data Cache, tagged `site-config`. Powers ISR for the
// global layout/header/footer config shared across every page.
export const getSiteConfig = cache(
  withNextCache(_getSiteConfig, nextCacheKeyParts.siteConfig, {
    tags: [cacheTags.siteConfig],
  }),
);
