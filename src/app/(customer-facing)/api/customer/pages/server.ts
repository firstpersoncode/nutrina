import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import { getLocaleContext } from '@/app/(customer-facing)/lib/i18n-server';
import { getAllPublicPages as _repoGetAllPublicPages } from '@/app/(customer-facing)/api/customer/pages/repositories/pages';
import { getPublishedPageBySlug as _repogetPublishedPageBySlug } from '@/app/(customer-facing)/api/customer/pages/repositories/pages';

async function _getAllPages() {
  return _repoGetAllPublicPages();
}

async function _getPageBySlug(slug: string, locale: string, defaultLocale: string) {
  return _repogetPublishedPageBySlug(slug, locale, defaultLocale);
}

const _cachedGetAllPages = withNextCache(_getAllPages, nextCacheKeyParts.page.all, {
  tags: [cacheTags.pages],
});

const _cachedGetPageBySlug = withNextCache(
  _getPageBySlug,
  nextCacheKeyParts.page.bySlug,
  { tags: [cacheTags.pages] },
);

export const getAllPages = cache(_cachedGetAllPages);

export const getPageBySlug = cache(async (slug: string) => {
  const { locale, defaultLocale } = await getLocaleContext();
  return _cachedGetPageBySlug(slug, locale, defaultLocale);
});
