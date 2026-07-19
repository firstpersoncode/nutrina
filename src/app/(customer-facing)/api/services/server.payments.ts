import { HANDLER_GET as _listActivePaymentMethods } from '../(routes)/customer/server/v1/payment-methods/handler';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';

// Layer 2 — Next.js Data Cache, tagged `payment-methods`.
export const listActivePaymentMethods = cache(
  withNextCache(_listActivePaymentMethods, nextCacheKeyParts.paymentMethod, {
    tags: [cacheTags.paymentMethods],
  }),
);
