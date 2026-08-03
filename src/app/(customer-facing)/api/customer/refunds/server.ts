import { cache } from 'react';
import { getCustomerId } from '@/app/(customer-facing)/lib/customer-session';
import { hasOpenRefundRequest as _hasOpenRefundRequestRepo } from '@/app/(customer-facing)/api/customer/refunds/repositories/refunds';

async function _hasOpenRefundRequest(orderId: string): Promise<boolean> {
  const customerId = await getCustomerId();
  if (!customerId) throw new Error("Not authenticated");
  return _hasOpenRefundRequestRepo(orderId);
}

// User-specific: React per-request dedup only.
export const hasOpenRefundRequest = cache(async function hasOpenRefundRequest(
  orderId: string,
): Promise<boolean> {
  return _hasOpenRefundRequest(orderId);
});
