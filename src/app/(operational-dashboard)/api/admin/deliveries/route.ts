import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { addresses, deliveries, fulfillments, orders, payments } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, errorResponse, handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listDeliveries } from "./services/server";
import { canCreateDeliveryOnDay } from "./lib/delivery-rules";
import { deliveryCreateSchema } from "./lib/schema";
import { deliveryCode } from "@/app/(operational-dashboard)/lib/code";

// GET /api/admin/deliveries — level 2, default closest-time sort
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(2);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listDeliveries({
      ...params,
      // no explicit order → server defaults to closest scheduledAt
      order: searchParams.get("order") as "asc" | "desc" | null ?? undefined,
      filters: { status: searchParams.get("status") ?? undefined },
    });
    return ok(result);
  });
}

// POST /api/admin/deliveries — create a delivery for an order
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(2);
    const body = deliveryCreateSchema.parse(await req.json());

    const order = await db.query.orders.findFirst({
      where: eq(orders.code, body.orderCode),
    });
    if (!order) return errorResponse("Order not found", 404);
    // A delivery can only be scheduled for a paid, active order — i.e. one that
    // has been fulfilled (fulfillment is created when the invoice is paid).
    if (order.status !== "active") {
      return errorResponse(
        "Order must be active (paid & fulfilled) to create a delivery",
        409,
      );
    }
    const fulfillment = await db.query.fulfillments.findFirst({
      where: and(
        eq(fulfillments.orderId, order.id),
        eq(fulfillments.status, "active"),
      ),
    });
    if (!fulfillment) {
      return errorResponse(
        "Order has no active fulfillment; cannot create a delivery",
        409,
      );
    }

    // A delivery can only be created once the payment is finished.
    const finishedPayment = await db.query.payments.findFirst({
      where: and(
        eq(payments.orderId, order.id),
        eq(payments.status, "finished"),
      ),
    });
    if (!finishedPayment) {
      return errorResponse(
        "Order payment is not finished; cannot create a delivery",
        409,
      );
    }

    // Delivery address is derived from the customer's primary address — require it.
    const primaryAddress = await db.query.addresses.findFirst({
      where: and(
        eq(addresses.ownerId, order.customerId),
        eq(addresses.isPrimary, true),
      ),
    });
    if (!primaryAddress) {
      return errorResponse(
        "Customer has no primary address; cannot create a delivery",
        409,
      );
    }

    // Delivery time-of-day is derived from the order's deliveryTime; the admin
    // only chooses the date. Compose the scheduled moment from date + time.
    if (!order.deliveryTime) {
      return errorResponse("Order has no delivery time set", 409);
    }
    const scheduledAt = new Date(`${body.deliveryDate}T${order.deliveryTime}:00`);
    if (Number.isNaN(scheduledAt.getTime())) {
      return errorResponse("Invalid delivery date or order delivery time", 400);
    }

    // Scheduled time must fall within the order's delivery-time range.
    if (order.startsAt && scheduledAt < order.startsAt) {
      return errorResponse("Scheduled time is before the order start", 409);
    }
    if (order.endsAt && scheduledAt > order.endsAt) {
      return errorResponse("Scheduled time is after the order end", 409);
    }

    const existing = await db
      .select({ status: deliveries.status, scheduledAt: deliveries.scheduledAt })
      .from(deliveries)
      .where(eq(deliveries.orderId, order.id));

    if (!canCreateDeliveryOnDay(existing, scheduledAt)) {
      return errorResponse(
        "An active or finished delivery already exists for this order that day",
        409,
      );
    }

    const [row] = await db
      .insert(deliveries)
      .values({
        code: deliveryCode(),
        orderId: order.id,
        scheduledAt,
        status: "pending",
        createdBy: admin.sub,
      })
      .returning();

    return created(row);
  });
}
