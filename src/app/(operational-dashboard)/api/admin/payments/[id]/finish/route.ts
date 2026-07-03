import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/payments/:id/finish — finish invoice (only if paid)
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;

    const [row] = await db
      .update(payments)
      .set({ status: "finished", finishedAt: new Date(), finishedBy: admin.sub })
      .where(and(eq(payments.code, id), eq(payments.status, "paid")))
      .returning();

    if (!row) {
      return errorResponse("Payment not found or not in paid state", 409);
    }
    return ok(row);
  });
}
