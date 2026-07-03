import { NextRequest } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { deliveries } from "@/db/schema";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { getActiveDelivery } from "../../services/server";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/courier/deliveries/:id/pick — courier picks a prepared delivery
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const courier = await requireCourier();
    const { id } = await params;

    // Only one active delivery at a time.
    const active = await getActiveDelivery(courier.sub);
    if (active) {
      return errorResponse("Finish your current delivery first", 409);
    }

    const [row] = await db
      .update(deliveries)
      .set({ status: "picked", pickedAt: new Date(), pickedBy: courier.sub })
      .where(
        and(
          eq(deliveries.code, id),
          eq(deliveries.status, "prepared"),
          isNull(deliveries.pickedBy),
        ),
      )
      .returning();

    if (!row) return errorResponse("Delivery not available to pick", 409);
    return ok(row);
  });
}
