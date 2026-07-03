import { NextRequest } from "next/server";
import { and, eq, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { deliveries } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/deliveries/:id/cancel
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(2);
    const { id } = await params;

    const [row] = await db
      .update(deliveries)
      .set({ status: "cancelled", cancelledAt: new Date(), cancelledBy: admin.sub })
      .where(
        and(
          eq(deliveries.code, id),
          notInArray(deliveries.status, ["cancelled", "finished"]),
        ),
      )
      .returning();

    if (!row) {
      return errorResponse("Delivery not found or already closed", 409);
    }
    return ok(row);
  });
}
