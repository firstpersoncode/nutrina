import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import { getAllPublicPages as _repoGetAllPublicPages } from '@/app/(customer-facing)/api/repositories/pages';
import { getPublishedPageBySlug as _repogetPublishedPageBySlug } from '@/app/(customer-facing)/api/repositories/pages';

async function _getAllPages() {
  return _repoGetAllPublicPages();
}

async function _getPageBySlug(slug: string) {
  return _repogetPublishedPageBySlug(slug);
}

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
