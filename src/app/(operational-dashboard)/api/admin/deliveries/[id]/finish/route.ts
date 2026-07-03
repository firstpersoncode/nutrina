import { NextRequest } from "next/server";
import { and, eq, isNotNull, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { deliveries } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/deliveries/:id/finish — only if delivered_at is set
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(2);
    const { id } = await params;

    const [row] = await db
      .update(deliveries)
      .set({ status: "finished", finishedAt: new Date(), finishedBy: admin.sub })
      .where(
        and(
          eq(deliveries.code, id),
          isNotNull(deliveries.deliveredAt),
          notInArray(deliveries.status, ["cancelled", "finished"]),
        ),
      )
      .returning();

    if (!row) {
      return errorResponse(
        "Delivery not found, not yet delivered, or already closed",
        409,
      );
    }
    return ok(row);
  });
}
