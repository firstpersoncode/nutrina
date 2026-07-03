import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { deliveries } from "@/db/schema";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/courier/deliveries/:id/deliver — drag-to-deliver sets delivered_at
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const courier = await requireCourier();
    const { id } = await params;

    const [row] = await db
      .update(deliveries)
      .set({ status: "delivered", deliveredAt: new Date() })
      .where(
        and(
          eq(deliveries.code, id),
          eq(deliveries.pickedBy, courier.sub),
          eq(deliveries.status, "picked"),
        ),
      )
      .returning();

    if (!row) return errorResponse("Delivery not in a deliverable state", 409);
    return ok(row);
  });
}
