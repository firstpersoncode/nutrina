// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import { cache } from 'react';
import { HANDLER_GET as _hasOpenRefundRequest } from '../(routes)/customer/server/v1/refunds/status/handler';

// const basePath = "/v1/refunds"

export const hasOpenRefundRequest = cache(async function hasOpenRefundRequest(
  orderId: string,
): Promise<boolean> {
  // const { hasOpenRefundRequest: hasOpen } = await serverGet<{
  //   hasOpenRefundRequest: boolean;
  // }>(`${basePath}/status?orderId=${encodeURIComponent(orderId)}`);
  // return hasOpen;

  return _hasOpenRefundRequest(orderId);
});
