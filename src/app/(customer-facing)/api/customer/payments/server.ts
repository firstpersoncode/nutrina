import { listActivePaymentMethods as _listActivePaymentMethodsRepo } from '@/app/(customer-facing)/api/customer/payment-methods/repositories/payment-methods';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';

async function _listActivePaymentMethods() {
  return _listActivePaymentMethodsRepo();
}

// Layer 2 — Next.js Data Cache, tagged `payment-methods`.
export const listActivePaymentMethods = cache(
  withNextCache(_listActivePaymentMethods, nextCacheKeyParts.paymentMethod, {
    tags: [cacheTags.paymentMethods],
  }),
);
