import { OrderAggregate } from '@/app/(customer-facing)/api/repositories/orders';
import { HANDLER_GET as _getOrderByCode } from '../(routes)/customer/server/v1/orders/[invoiceCode]/handler';
import { cache } from 'react';

// User-specific reads stay out of the shared Next.js Data Cache (Layer 2) to
// avoid cross-customer leakage. React `cache()` dedupes within a request;
// cross-request caching is handled by the Redis layer (Layer 1) in the
// repository, keyed by invoice code and purged on payment/refund changes.
export const getOrderByCode = cache(async function getOrderByCode(
  invoiceCode: string,
): Promise<OrderAggregate> {
  const order = await _getOrderByCode(invoiceCode);
  if (!order) throw new Error('Order not found');
  return order;
});

export const getOrderById = cache(async function getOrderById(
  orderId: string,
): Promise<OrderAggregate> {
  const order = await _getOrderByCode(orderId);
  if (!order) throw new Error('Order not found');
  return order;
});
