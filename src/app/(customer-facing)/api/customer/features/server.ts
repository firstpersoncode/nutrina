import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import { getLocaleContext } from '@/app/(customer-facing)/lib/i18n-server';
import { getFeatureBySlug as _repoGetFeatureBySlug } from '@/app/(customer-facing)/api/customer/features/repositories/features';

async function _getFeatureBySlug(slug: string, locale: string, defaultLocale: string) {
  return _repoGetFeatureBySlug(slug, locale, defaultLocale);
}

const _cachedGetFeatureBySlug = withNextCache(
  _getFeatureBySlug,
  nextCacheKeyParts.feature.bySlug,
  { tags: [cacheTags.features] },
);

export const getFeatureBySlug = cache(async (slug: string) => {
  const { locale, defaultLocale } = await getLocaleContext();
  return _cachedGetFeatureBySlug(slug, locale, defaultLocale);
});
