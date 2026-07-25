import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import { getFeatureBySlug as _repoGetFeatureBySlug } from '@/app/(customer-facing)/api/repositories/features';


async function _getFeatureBySlug(slug: string) {
  return _repoGetFeatureBySlug(slug);
}

export const getFeatureBySlug = cache(
  withNextCache(_getFeatureBySlug, nextCacheKeyParts.feature.bySlug, {
    tags: [cacheTags.features],
  }),
);
