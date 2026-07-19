import { NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import {
  findPendingPayment,
  setPaymentGatewayRef,
} from "@/app/(customer-facing)/api/repositories/payments";
import { createSnapTransaction } from "./lib/snap-transaction";
import { findOwnedOrder } from "@/app/(customer-facing)/api/repositories/orders";
import { findCustomerById } from "@/app/(customer-facing)/api/repositories/customers";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";

const schema = z.object({ orderId: z.string().uuid() });

// POST /api/payments — create a Midtrans Snap transaction for an order's invoice
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const { orderId } = schema.parse(await req.json());

    const order = await findOwnedOrder(customerId, orderId);
    if (!order) return errorResponse("Order not found", 404);

    const payment = await findPendingPayment(orderId);
    if (!payment) return errorResponse("No pending payment for this order", 409);

    const customer = await findCustomerById(customerId);

    // Unique gateway order id (Midtrans requires uniqueness per attempt).
    const gatewayOrderId = `${orderId}-${payment.id.slice(0, 8)}`;
    const snap = await createSnapTransaction({
      orderId: gatewayOrderId,
      grossAmount: payment.total,
      customer: {
        name: customer?.name ?? "Customer",
        email: customer?.email ?? "customer@example.com",
        phone: customer?.phone ?? "",
      },
    });

    await setPaymentGatewayRef(payment.id, gatewayOrderId);

    // Invalidate the cached order/invoice aggregate (gatewayRef changed).
    await revalidate({ tags: [cacheTags.orders] });
    return ok({ redirectUrl: snap.redirectUrl, token: snap.token });
  });
}
