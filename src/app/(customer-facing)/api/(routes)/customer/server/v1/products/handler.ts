import { listActiveProducts } from '@/app/(customer-facing)/api/repositories/products';
import { cache } from 'react';

export const HANDLER_GET = cache(async function HANDLER_GET(input: {
  page: number;
  pageSize: number;
  labels?: string[];
  promoCode?: string;
  q?: string;
}) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 12);
  return listActiveProducts({
    page,
    pageSize,
    labels: input.labels ?? [],
    promoCode: input.promoCode,
    q: input.q,
  });
});
