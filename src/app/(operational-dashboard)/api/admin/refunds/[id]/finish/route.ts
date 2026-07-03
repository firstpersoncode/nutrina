import { NextRequest } from "next/server";
import { and, eq, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { refunds } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/refunds/:id/finish — mark refunded + finished
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;
    const now = new Date();

    const [row] = await db
      .update(refunds)
      .set({
        status: "finished",
        refundAt: now,
        refundBy: admin.sub,
        finishedAt: now,
        finishedBy: admin.sub,
      })
      .where(
        and(
          eq(refunds.code, id),
          notInArray(refunds.status, ["cancelled", "finished"]),
        ),
      )
      .returning();

    if (!row) return errorResponse("Refund not found or already closed", 409);
    return ok(row);
  });
}
