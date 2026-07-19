import { HANDLER_GET as _getAllPages } from '../(routes)/customer/server/v1/pages/handler';
import { HANDLER_GET as _getPageBySlug } from '../(routes)/customer/server/v1/pages/[slug]/handler';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';

// Layer 2 — Next.js Data Cache, tagged `pages`. Powers ISR for the
// `generateStaticParams`/`force-static` home and CMS pages.
export const getAllPages = cache(
  withNextCache(_getAllPages, nextCacheKeyParts.page.all, {
    tags: [cacheTags.pages],
  }),
);

export const getPageBySlug = cache(
  withNextCache(_getPageBySlug, nextCacheKeyParts.page.bySlug, {
    tags: [cacheTags.pages],
  }),
);

