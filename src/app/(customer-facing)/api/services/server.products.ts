import type { Paginated } from '@/app/(customer-facing)/lib/http';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import {
  listActiveProducts as listActiveProductsRepo,
  getPublicProduct,
  getActiveProductLabels as getActiveProductLabelsRepo,
  relatedProducts,
} from '@/app/(customer-facing)/api/repositories/products';

// Layer 2 — Next.js Data Cache (tagged). React `cache()` dedupes within a
// request; `withNextCache` persists across requests and is purged via
// `revalidateTag('products')`. The repository read underneath is itself
// Redis-cached (Layer 1), so a Data-Cache miss still avoids the database.

async function _getProductByCode(code: string) {
  return getPublicProduct(code);
}

async function _listActiveProducts(input: {
  page: number;
  pageSize: number;
  labels?: string[];
  promoCode?: string;
  q?: string;
}) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 12);
  return listActiveProductsRepo({
    page,
    pageSize,
    labels: input.labels ?? [],
    promoCode: input.promoCode,
    q: input.q,
  });
}

async function _getActiveProductLabels() {
  return getActiveProductLabelsRepo();
}

async function _getRelatedProducts(ids: string[]) {
  return relatedProducts(ids);
}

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
