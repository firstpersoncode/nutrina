import { relatedProducts } from '@/app/(customer-facing)/api/repositories/products';
import { cache } from 'react';

export const HANDLER_GET = cache(async function HANDLER_GET(ids: string[]) {
  return relatedProducts(ids);
});