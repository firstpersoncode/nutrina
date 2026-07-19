import { getPublicProduct } from '@/app/(customer-facing)/api/repositories/products';

export async function HANDLER_GET(code: string) {
  return getPublicProduct(code);
}