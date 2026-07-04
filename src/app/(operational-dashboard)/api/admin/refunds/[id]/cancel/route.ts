import { NextRequest } from "next/server";
import { and, eq, ne, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { customerRefundRequests, refunds } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/refunds/:id/cancel
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;

    const [row] = await db
      .update(refunds)
      .set({ status: "cancelled", cancelledAt: new Date(), cancelledBy: admin.sub })
      .where(
        and(
          eq(refunds.code, id),
          notInArray(refunds.status, ["cancelled", "finished"]),
        ),
      )
      .returning();

    if (!row) return errorResponse("Refund not found or already closed", 409);

    // Close the underlying OTP request so the customer can request a fresh refund.
    await db
      .update(customerRefundRequests)
      .set({ status: "rejected" })
      .where(
        and(
          eq(customerRefundRequests.orderId, row.orderId),
          ne(customerRefundRequests.status, "rejected"),
        ),
      );

    return ok(row);
  });
}
