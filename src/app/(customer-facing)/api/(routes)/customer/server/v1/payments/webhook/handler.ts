import { updatePaymentFromWebhook } from '@/app/(customer-facing)/api/repositories/payments';
import {
  verifyNotificationSignature,
  mapPaymentStatus,
  type MidtransStatus,
} from './lib/payment-status';
import { cache } from 'react';

interface Notification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: MidtransStatus;
}

export const HANDLER_POST = cache(async function HANDLER_POST(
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
  return true;
});
