import { NextRequest } from "next/server";
import { z } from "zod";
import { created, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import {
  findLatestRefundRequest,
  createRefund,
} from "@/app/(customer-facing)/api/customer/refunds/repositories/refunds";
import { findOwnedOrder } from "@/app/(customer-facing)/api/customer/orders/repositories/orders";
import { findFinishedPayment } from "@/app/(customer-facing)/api/customer/payments/repositories/payments";
import { verifyOtp } from "@/app/(customer-facing)/api/customer/refunds/repositories/otps";
import { findCustomerPhone } from "@/app/(customer-facing)/api/customer/customers/repositories/customers";
import { refundCode } from "./lib/code";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";

const schema = z.object({
  orderId: z.string().uuid(),
  code: z.string().min(4),
});

// POST /api/customer/refunds/verify — validate OTP then create the refund request
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const { orderId, code } = schema.parse(await req.json());

    const order = await findOwnedOrder(customerId, orderId);
    if (!order) return errorResponse("Order not found", 404);

    const customer = await findCustomerPhone(customerId);
    if (!customer) return errorResponse("Customer not found", 404);

    const valid = await verifyOtp({
      phone: customer.phone,
      purpose: "refund_request",
      code,
      refId: orderId,
    });
    if (!valid) return errorResponse("Invalid or expired OTP", 400);

    // Refund amount = the finished payment total.
    const payment = await findFinishedPayment(orderId);

    // Carry the reason the customer gave at request time.
    const reqRow = await findLatestRefundRequest(orderId);

    const refund = await createRefund({
      code: refundCode(),
      orderId,
      createdBy: customerId,
      total: payment?.total ?? order.total,
      reason: reqRow?.reason ?? null,
      bankName: reqRow?.bankName ?? null,
      bankAccount: reqRow?.bankAccount ?? null,
      bankAccountName: reqRow?.bankAccountName ?? null,
      expiredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // Invalidate cached order + refund caches so the invoice page shows the
    // new refund and the open-request flag flips.
    await revalidate({
      tags: [
        cacheTags.orders,
        cacheTags.order(order.code ?? orderId),
        cacheTags.refunds,
        cacheTags.refund(orderId),
      ],
    });
    return created({ refundId: refund.id });
  });
}
