import type { Paginated } from '@/app/(customer-facing)/lib/http';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import { getLocaleContext } from '@/app/(customer-facing)/lib/i18n-server';
import {
  listActiveProducts as listActiveProductsRepo,
  getPublicProduct,
  getActiveProductLabels as getActiveProductLabelsRepo,
  relatedProducts,
} from '@/app/(customer-facing)/api/customer/products/repositories/products';

// Layer 2 — Next.js Data Cache (tagged). React `cache()` dedupes within a
// request; `withNextCache` persists across requests and is purged via
// `revalidateTag('products')`. The repository read underneath is itself
// Redis-cached (Layer 1), so a Data-Cache miss still avoids the database.
//
// Locale is injected via `getLocaleContext()` OUTSIDE the `withNextCache`
// wrapper so it becomes part of the cache-key args (per-locale entries).

async function _getProductByCode(
  code: string,
  locale: string,
  defaultLocale: string,
) {
  return getPublicProduct(code, locale, defaultLocale);
}

async function _listActiveProducts(input: {
  page: number;
  pageSize: number;
  labels?: string[];
  promoCode?: string;
  q?: string;
  locale: string;
  defaultLocale: string;
}) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 12);
  return listActiveProductsRepo({
    page,
    pageSize,
    labels: input.labels ?? [],
    promoCode: input.promoCode,
    q: input.q,
    locale: input.locale,
    defaultLocale: input.defaultLocale,
  });
}

async function _getActiveProductLabels() {
  return getActiveProductLabelsRepo();
}

async function _getRelatedProducts(
  ids: string[],
  locale: string,
  defaultLocale: string,
) {
  return relatedProducts(ids, locale, defaultLocale);
}

const _cachedProductByCode = withNextCache(
  _getProductByCode,
  nextCacheKeyParts.product.byCode,
  { tags: [cacheTags.products] },
);

const _cachedListActiveProducts = withNextCache(
  _listActiveProducts,
  nextCacheKeyParts.product.list,
  { tags: [cacheTags.products] },
);

const _cachedRelatedProducts = withNextCache(
  _getRelatedProducts,
  nextCacheKeyParts.product.related,
  { tags: [cacheTags.products] },
);

export const getProductByCode = cache(async (code: string) => {
  const { locale, defaultLocale } = await getLocaleContext();
  return _cachedProductByCode(code, locale, defaultLocale);
});

export const listActiveProducts = cache(
  async (input: {
    page: number;
    pageSize: number;
    labels?: string[];
    promoCode?: string;
    q?: string;
  }) => {
    const { locale, defaultLocale } = await getLocaleContext();
    return _cachedListActiveProducts({ ...input, locale, defaultLocale });
  },
);

export const getActiveProductLabels = cache(
  withNextCache(
    _getActiveProductLabels,
    nextCacheKeyParts.product.labels,
    { tags: [cacheTags.products] },
  ),
);

export const getRelatedProducts = cache(async (ids: string[]) => {
  const { locale, defaultLocale } = await getLocaleContext();
  return _cachedRelatedProducts(ids, locale, defaultLocale);
});
