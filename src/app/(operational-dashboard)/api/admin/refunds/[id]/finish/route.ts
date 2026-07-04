import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { refunds } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/refunds/:id/finish — finish refund (only if refunded).
// Mirrors the payment finish flow (paid→finished ⇒ refunded→finished).
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;

    const [row] = await db
      .update(refunds)
      .set({ status: "finished", finishedAt: new Date(), finishedBy: admin.sub })
      .where(and(eq(refunds.code, id), eq(refunds.status, "refunded")))
      .returning();

    if (!row) {
      return errorResponse("Refund not found or not in refunded state", 409);
    }
    return ok(row);
  });
}
