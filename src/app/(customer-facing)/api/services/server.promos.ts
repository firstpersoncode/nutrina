// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import type { Paginated } from '@/app/(customer-facing)/lib/http';
import type { PublicPromo } from '@/app/(customer-facing)/api/repositories/types';
import { HANDLER_GET as _listActivePromos } from '../(routes)/customer/server/v1/promos/handler';
import { HANDLER_GET as _getPromoByCode } from '../(routes)/customer/server/v1/promos/[code]/handler';
import { HANDLER_GET as _getActivePromoLabels } from '../(routes)/customer/server/v1/promos/labels/handler';
import { HANDLER_GET as _getProductsForPromo } from '../(routes)/customer/server/v1/promos/products-for-promo/handler';
import { cache } from 'react';

// const basePath = "/v1/promos"

export const getPromoByCode = cache(async function getPromoByCode(
  code: string,
): Promise<PublicPromo | null> {
  // const { promo } = await serverGet<{ promo: PublicPromo | null }>(
  //   `${basePath}/${encodeURIComponent(code)}`,
  // );
  // return promo;

  return _getPromoByCode(code);
});

export const listActivePromos = cache(async function listActivePromos(input: {
  page: number;
  pageSize: number;
  label?: string;
}): Promise<Paginated<PublicPromo>> {
  // const qs = new URLSearchParams();
  // qs.set('page', String(input.page));
  // qs.set('pageSize', String(input.pageSize));
  // if (input.label) qs.set('label', input.label);
  // return serverGet<Paginated<PublicPromo>>(`${basePath}?${qs}`);

  return _listActivePromos(input);
});

export const getActivePromoLabels = cache(
  async function getActivePromoLabels(): Promise<string[]> {
    // const { labels } = await serverGet<{ labels: string[] }>(
    //   `${basePath}/labels`,
    // );
    // return labels;

    return _getActivePromoLabels();
  },
);

export const getProductsForPromo = cache(async function getProductsForPromo(
  promoId: string,
): Promise<{ id: string; code: string | null; title: string }[]> {
  // const { products } = await serverGet<{
  //   products: { id: string; code: string | null; title: string }[];
  // }>(`${basePath}/products-for-promo?promoId=${encodeURIComponent(promoId)}`);
  // return products;

  return _getProductsForPromo(promoId);
});
