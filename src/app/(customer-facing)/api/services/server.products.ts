import type { Paginated } from '@/app/(customer-facing)/lib/http';
import { HANDLER_GET as _listActiveProducts } from '../(routes)/customer/server/v1/products/handler';
import { HANDLER_GET as _getProductByCode } from '../(routes)/customer/server/v1/products/[code]/handler';
import { HANDLER_GET as _getActiveProductLabels } from '../(routes)/customer/server/v1/products/labels/handler';
import { HANDLER_GET as _getRelatedProducts } from '../(routes)/customer/server/v1/products/related/handler';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';

// Layer 2 — Next.js Data Cache (tagged). React `cache()` dedupes within a
// request; `withNextCache` persists across requests and is purged via
// `revalidateTag('products')`. The repository read underneath is itself
// Redis-cached (Layer 1), so a Data-Cache miss still avoids the database.

export const getProductByCode = cache(
  withNextCache(
    _getProductByCode,
    nextCacheKeyParts.product.byCode,
    { tags: [cacheTags.products] },
  ),
);

export const listActiveProducts = cache(
  withNextCache(
    _listActiveProducts,
    nextCacheKeyParts.product.list,
    { tags: [cacheTags.products] },
  ),
);

export const getActiveProductLabels = cache(
  withNextCache(
    _getActiveProductLabels,
    nextCacheKeyParts.product.labels,
    { tags: [cacheTags.products] },
  ),
);

export const getRelatedProducts = cache(
  withNextCache(
    _getRelatedProducts,
    nextCacheKeyParts.product.related,
    { tags: [cacheTags.products] },
  ),
);

