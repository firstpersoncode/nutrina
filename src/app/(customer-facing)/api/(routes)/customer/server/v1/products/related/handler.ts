import { relatedProducts } from '@/app/(customer-facing)/api/repositories/products';

export async function HANDLER_GET(ids: string[]) {
  return relatedProducts(ids);
}