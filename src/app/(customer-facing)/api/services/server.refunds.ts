import { cache } from 'react';
import { HANDLER_GET as _hasOpenRefundRequest } from '../(routes)/customer/server/v1/refunds/status/handler';

// User-specific: React per-request dedup only.
export const hasOpenRefundRequest = cache(async function hasOpenRefundRequest(
  orderId: string,
): Promise<boolean> {
  return _hasOpenRefundRequest(orderId);
});
