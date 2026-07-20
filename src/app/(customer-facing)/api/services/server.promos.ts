import type { Paginated } from '@/app/(customer-facing)/lib/http';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import {
  listActivePromos as listActivePromosRepo,
  getPublicPromo,
  getActivePromoLabels as getActivePromoLabelsRepo,
  productsForPromo,
} from '@/app/(customer-facing)/api/repositories/promos';

// Layer 2 — Next.js Data Cache, tagged `promos` (and `products` for the
// products-for-promo view, since it reads the products table).
async function _getPromoByCode(code: string) {
  return getPublicPromo(code);
}

async function _listActivePromos(input: {
  page: number;
  pageSize: number;
  label?: string;
}) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 9);
  return listActivePromosRepo({ page, pageSize, label: input.label });
}

async function _getActivePromoLabels() {
  return getActivePromoLabelsRepo();
}

async function _getProductsForPromo(promoId: string) {
  return productsForPromo(promoId);
}

export const getPromoByCode = cache(
  withNextCache(
    _getPromoByCode,
    nextCacheKeyParts.promo.byCode,
    { tags: [cacheTags.promos] },
  ),
);

export const listActivePromos = cache(
  withNextCache(
    _listActivePromos,
    nextCacheKeyParts.promo.list,
    { tags: [cacheTags.promos] },
  ),
);

export const getActivePromoLabels = cache(
  withNextCache(
    _getActivePromoLabels,
    nextCacheKeyParts.promo.labels,
    { tags: [cacheTags.promos] },
  ),
);

export const getProductsForPromo = cache(
  withNextCache(
    _getProductsForPromo,
    nextCacheKeyParts.promo.productsForPromo,
    { tags: [cacheTags.promos, cacheTags.products] },
  ),
);
