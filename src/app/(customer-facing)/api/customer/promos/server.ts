import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import {
  cacheTags,
  nextCacheKeyParts,
} from '@/app/(customer-facing)/lib/cacheKeys';
import { getLocaleContext } from '@/app/(customer-facing)/lib/i18n-server';
import {
  listActivePromos as listActivePromosRepo,
  getPublicPromo,
  getActivePromoLabels as getActivePromoLabelsRepo,
  productsForPromo,
} from '@/app/(customer-facing)/api/customer/promos/repositories/promos';

async function _getPromoByCode(code: string, locale: string, defaultLocale: string) {
  return getPublicPromo(code, locale, defaultLocale);
}

async function _listActivePromos(input: {
  page: number;
  pageSize: number;
  label?: string;
  locale: string;
  defaultLocale: string;
}) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 9);
  return listActivePromosRepo({ page, pageSize, label: input.label, locale: input.locale, defaultLocale: input.defaultLocale });
}

async function _getActivePromoLabels() {
  return getActivePromoLabelsRepo();
}

async function _getProductsForPromo(promoId: string) {
  return productsForPromo(promoId);
}

const _cachedGetPromoByCode = withNextCache(_getPromoByCode, nextCacheKeyParts.promo.byCode, {
  tags: [cacheTags.promos],
});

const _cachedListActivePromos = withNextCache(_listActivePromos, nextCacheKeyParts.promo.list, {
  tags: [cacheTags.promos],
});

const _cachedProductsForPromo = withNextCache(
  _getProductsForPromo,
  nextCacheKeyParts.promo.productsForPromo,
  { tags: [cacheTags.promos, cacheTags.products] },
);

export const getPromoByCode = cache(async (code: string) => {
  const { locale, defaultLocale } = await getLocaleContext();
  return _cachedGetPromoByCode(code, locale, defaultLocale);
});

export const listActivePromos = cache(
  async (input: { page: number; pageSize: number; label?: string }) => {
    const { locale, defaultLocale } = await getLocaleContext();
    return _cachedListActivePromos({ ...input, locale, defaultLocale });
  },
);

export const getActivePromoLabels = cache(
  withNextCache(_getActivePromoLabels, nextCacheKeyParts.promo.labels, {
    tags: [cacheTags.promos],
  }),
);

export const getProductsForPromo = cache(
  withNextCache(
    _getProductsForPromo,
    nextCacheKeyParts.promo.productsForPromo,
    { tags: [cacheTags.promos, cacheTags.products] },
  ),
);
