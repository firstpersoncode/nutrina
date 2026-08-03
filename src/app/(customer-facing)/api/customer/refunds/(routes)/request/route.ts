import { NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import {
  hasBlockingRefund,
  hasOpenRefundRequest,
  createCustomerRefundRequest,
} from "@/app/(customer-facing)/api/customer/refunds/repositories/refunds";
import { findOwnedOrder } from "@/app/(customer-facing)/api/customer/orders/repositories/orders";
import { findFinishedPayment } from "@/app/(customer-facing)/api/customer/payments/repositories/payments";
import { findCustomerPhone } from "@/app/(customer-facing)/api/customer/customers/repositories/customers";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";

const schema = z.object({
  orderId: z.string().uuid(),
  reason: z.string().min(1, "reason required"),
  bankName: z.string().min(1, "bank name required"),
  bankAccount: z.string().min(1, "bank account required"),
  bankAccountName: z.string().min(1, "beneficiary name required"),
});

// POST /api/customer/refunds/request — validate eligibility, send OTP to customer WhatsApp
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const { orderId, reason, bankName, bankAccount, bankAccountName } =
      schema.parse(await req.json());

    const order = await findOwnedOrder(customerId, orderId);
    if (!order) return errorResponse("Order not found", 404);

    // Payment must be finished (successful in the system).
    const paidFinished = await findFinishedPayment(orderId);
    if (!paidFinished) {
      return errorResponse("Refund available only after payment is finished", 409);
    }

    // No active or finished refund (only cancelled/none allowed).
    if (await hasBlockingRefund(orderId)) {
      return errorResponse("An active or completed refund already exists", 409);
    }

    // Block a second request while one is still open (pending/approved, even
    // before the OTP is verified).
    if (await hasOpenRefundRequest(orderId)) {
      return errorResponse("A refund request already exists for this order", 409);
    }

    const customer = await findCustomerPhone(customerId);
    if (!customer) return errorResponse("Customer not found", 404);

    await createCustomerRefundRequest({
      phone: customer.phone,
      orderId,
      customerId,
      label: `Refund · ${customer.name} · order ${order.code ?? orderId.slice(0, 8)}`,
      reason,
      bankName,
      bankAccount,
      bankAccountName,
    });

    // Invalidate the cached refund/open-request flag for this order.
    await revalidate({ tags: [cacheTags.refunds, cacheTags.refund(orderId)] });
    return ok({ requested: true });
  });
}
