import { NextRequest } from "next/server";
import { and, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders, promos } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import { promoWriteSchema } from "../lib/schema";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const [row] = await db.select().from(promos).where(eq(promos.id, id)).limit(1);
    if (!row) return errorResponse("Promo not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const body = promoWriteSchema.partial().parse(await req.json());
    const [row] = await db
      .update(promos)
      .set(body)
      .where(eq(promos.id, id))
      .returning();
    if (!row) return errorResponse("Promo not found", 404);
    return ok(row);
  });
}

// Cannot delete if applied to any active/pending order.
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(9);
    const { id } = await params;

    const [{ value: activeRefs }] = await db
      .select({ value: count() })
      .from(orders)
      .where(
        and(eq(orders.promoId, id), inArray(orders.status, ["pending", "active"])),
      );

    if (activeRefs > 0) {
      return errorResponse(
        "Cannot delete: promo is applied to active orders",
        409,
      );
    }

    const [row] = await db
      .delete(promos)
      .where(eq(promos.id, id))
      .returning({ id: promos.id });
    if (!row) return errorResponse("Promo not found", 404);
    return noContent();
  });
}
