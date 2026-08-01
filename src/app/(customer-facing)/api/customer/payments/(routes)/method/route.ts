import { NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import {
  findPendingPayment,
  setPaymentMethod,
} from "@/app/(customer-facing)/api/customer/payments/repositories/payments";
import { findOwnedOrder } from "@/app/(customer-facing)/api/customer/orders/repositories/orders";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";

const schema = z.object({ orderId: z.string().uuid(), method: z.string().min(1) });

// POST /api/customer/payments/method — customer selects the bank they'll transfer to
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const { orderId, method } = schema.parse(await req.json());

    const order = await findOwnedOrder(customerId, orderId);
    if (!order) return errorResponse("Order not found", 404);

    const payment = await findPendingPayment(orderId);
    if (!payment) return errorResponse("No pending payment", 409);

    await setPaymentMethod(payment.id, method);
    // Invalidate the cached order/invoice aggregate (payment.method changed).
    await revalidate({ tags: [cacheTags.orders] });
    return ok({ method });
  });
}
