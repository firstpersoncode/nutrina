import { NextRequest } from "next/server";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { updatePaymentFromWebhook } from '@/app/(customer-facing)/api/customer/payments/repositories/payments';
import { revalidate } from '@/app/(customer-facing)/lib/cache-invalidation';
import { cacheTags } from '@/app/(customer-facing)/lib/cacheKeys';
import {
  verifyNotificationSignature,
  mapPaymentStatus,
  type MidtransStatus,
} from '../../lib/payment-status';

interface Notification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: MidtransStatus;
}

// POST /api/customer/integration/midtrans/webhook — Midtrans payment
// notification callback; verifies the signature and updates the order's
// payment status.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = (await req.json()) as Notification;
    const valid = await HANDLER_POST(body);
    if (!valid) return errorResponse("Invalid signature", 403);
    return ok({ received: true });
  });
}

async function HANDLER_POST(body: Notification): Promise<boolean> {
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

  await revalidate({ tags: [cacheTags.orders] });
  return true;
}
