import { NextRequest } from "next/server";
import { and, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import { productWriteSchema } from "../lib/schema";

type Ctx = { params: Promise<{ id: string }> };

// [id] path segment carries the product CODE (never the uuid).
export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id: code } = await params;
    const [row] = await db.select().from(products).where(eq(products.code, code)).limit(1);
    if (!row) return errorResponse("Product not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id: code } = await params;
    const body = productWriteSchema.partial().parse(await req.json());
    const [row] = await db
      .update(products)
      .set(body)
      .where(eq(products.code, code))
      .returning();
    if (!row) return errorResponse("Product not found", 404);
    return ok(row);
  });
}

// Cannot delete if referenced by any active/pending order.
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(9);
    const { id: code } = await params;

    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.code, code))
      .limit(1);
    if (!product) return errorResponse("Product not found", 404);

    const [{ value: activeRefs }] = await db
      .select({ value: count() })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(
        and(
          eq(orderItems.productId, product.id),
          inArray(orders.status, ["pending", "active"]),
        ),
      );
    if (activeRefs > 0) {
      return errorResponse("Cannot delete: product is part of active orders", 409);
    }

    await db.delete(products).where(eq(products.id, product.id));
    return noContent();
  });
}
