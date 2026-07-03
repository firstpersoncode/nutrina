import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { deliveries } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/deliveries/:id/prepare — set prepared_at
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(2);
    const { id } = await params;

    const [row] = await db
      .update(deliveries)
      .set({ status: "prepared", preparedAt: new Date() })
      .where(and(eq(deliveries.code, id), eq(deliveries.status, "pending")))
      .returning();

    if (!row) {
      return errorResponse("Delivery not found or not in pending state", 409);
    }
    return ok(row);
  });
}
