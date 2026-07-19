import type { Paginated } from '@/app/(customer-facing)/lib/http';
import { HANDLER_GET as _listActivePromos } from '../(routes)/customer/server/v1/promos/handler';
import { HANDLER_GET as _getPromoByCode } from '../(routes)/customer/server/v1/promos/[code]/handler';
import { HANDLER_GET as _getActivePromoLabels } from '../(routes)/customer/server/v1/promos/labels/handler';
import { HANDLER_GET as _getProductsForPromo } from '../(routes)/customer/server/v1/promos/products-for-promo/handler';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';

// Layer 2 — Next.js Data Cache, tagged `promos` (and `products` for the
// products-for-promo view, since it reads the products table).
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
