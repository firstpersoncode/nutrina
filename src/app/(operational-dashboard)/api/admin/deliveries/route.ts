import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { deliveries, orders } from "@/db/schema";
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
    if (order.status === "cancelled") {
      return errorResponse("Cannot create delivery for a cancelled order", 409);
    }

    // Scheduled time must fall within the order's delivery-time range.
    if (order.startsAt && body.scheduledAt < order.startsAt) {
      return errorResponse("Scheduled time is before the order start", 409);
    }
    if (order.endsAt && body.scheduledAt > order.endsAt) {
      return errorResponse("Scheduled time is after the order end", 409);
    }

    const existing = await db
      .select({ status: deliveries.status, scheduledAt: deliveries.scheduledAt })
      .from(deliveries)
      .where(eq(deliveries.orderId, order.id));

    if (!canCreateDeliveryOnDay(existing, body.scheduledAt)) {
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
        deliveryAddress: body.deliveryAddress,
        lat: body.lat,
        lng: body.lng,
        scheduledAt: body.scheduledAt,
        status: "pending",
        createdBy: admin.sub,
      })
      .returning();

    return created(row);
  });
}
