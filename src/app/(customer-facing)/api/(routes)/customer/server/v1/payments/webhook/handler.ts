import { updatePaymentFromWebhook } from '@/app/(customer-facing)/api/repositories/payments';
import { revalidate } from '@/app/(customer-facing)/lib/cache-invalidation';
import { cacheTags } from '@/app/(customer-facing)/lib/cacheKeys';
import {
  verifyNotificationSignature,
  mapPaymentStatus,
  type MidtransStatus,
} from './lib/payment-status';

interface Notification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: MidtransStatus;
}

export async function HANDLER_POST(
  body: Notification,
): Promise<boolean> {
  if (!verifyNotificationSignature(body)) return false;

  const status = mapPaymentStatus(body.transaction_status);
  const data: {
    status: 'pending' | 'paid' | 'expired';
    gatewayPayload: unknown;
    paidAt?: Date;
  } = {
    status,
    gatewayPayload: body,
  };
  if (status === 'paid') data.paidAt = new Date();

  await updatePaymentFromWebhook(body.order_id, data);

  // Gateway payment-status change: purge cached order/invoice aggregates so
  // the invoice page reflects the new payment status.
  await revalidate({ tags: [cacheTags.orders] });
  return true;
}
