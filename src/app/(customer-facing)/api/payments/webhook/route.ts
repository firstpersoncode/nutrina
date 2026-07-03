import { NextRequest } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import {
  verifyNotificationSignature,
  mapPaymentStatus,
  type MidtransStatus,
} from "@/app/(customer-facing)/lib/payment";

interface Notification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: MidtransStatus;
}

// POST /api/payments/webhook — Midtrans notification handler (public)
export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = (await req.json()) as Notification;

    if (!verifyNotificationSignature(body)) {
      return errorResponse("Invalid signature", 403);
    }

    const status = mapPaymentStatus(body.transaction_status);

    // gatewayRef == Midtrans order_id
    const set: Record<string, unknown> = { status, gatewayPayload: body };
    if (status === "paid") set.paidAt = new Date();

    // Never downgrade an admin-finished payment on a late gateway callback.
    await db
      .update(payments)
      .set(set)
      .where(
        and(eq(payments.gatewayRef, body.order_id), ne(payments.status, "finished")),
      );

    return ok({ received: true });
  });
}
