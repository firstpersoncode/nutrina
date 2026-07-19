// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import type { Paginated } from '@/app/(customer-facing)/lib/http';
import type {
  ProductWithPromo,
  PublicProduct,
} from '@/app/(customer-facing)/api/repositories/types';
import { HANDLER_GET as _listActiveProducts } from '../(routes)/customer/server/v1/products/handler';
import { HANDLER_GET as _getProductByCode } from '../(routes)/customer/server/v1/products/[code]/handler';
import { HANDLER_GET as _getActiveProductLabels } from '../(routes)/customer/server/v1/products/labels/handler';
import { HANDLER_GET as _getRelatedProducts } from '../(routes)/customer/server/v1/products/related/handler';
import { cache } from 'react';

// const basePath = "/v1/products"

export const getProductByCode = cache(async function getProductByCode(
  code: string,
): Promise<ProductWithPromo | null> {
  // const { product } = await serverGet<{ product: ProductWithPromo | null }>(
  //   `${basePath}/${encodeURIComponent(code)}`,
  // );
  // return product;

  return _getProductByCode(code);
});

export const listActiveProducts = cache(
  async function listActiveProducts(input: {
    page: number;
    pageSize: number;
    labels?: string[];
    promoCode?: string;
    q?: string;
  }): Promise<Paginated<ProductWithPromo>> {
    // const qs = new URLSearchParams();
    // qs.set('page', String(input.page));
    // qs.set('pageSize', String(input.pageSize));
    // if (input.labels?.length) qs.set('labels', input.labels.join(','));
    // if (input.promoCode) qs.set('promo', input.promoCode);
    // if (input.q) qs.set('q', input.q);
    // return serverGet<Paginated<ProductWithPromo>>(`${basePath}?${qs}`);

    return _listActiveProducts(input);
  },
);

export const getActiveProductLabels = cache(
  async function getActiveProductLabels(): Promise<string[]> {
    // const { labels } = await serverGet<{ labels: string[] }>(
    //   `${basePath}/labels`,
    // );
    // return labels;

    return _getActiveProductLabels();
  },
);

export const getRelatedProducts = cache(async function getRelatedProducts(
  ids: string[],
): Promise<PublicProduct[]> {
  // const { products } = await serverGet<{ products: PublicProduct[] }>(
  //   `${basePath}/related?ids=${ids.map(encodeURIComponent).join(',')}`,
  // );
  // return products;

  return _getRelatedProducts(ids);
});
