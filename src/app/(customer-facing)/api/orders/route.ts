import { NextRequest } from "next/server";
import { z } from "zod";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, payments, products, promos } from "@/db/schema";
import { created, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { computeOrderTotal, durationToDays } from "@/app/(customer-facing)/lib/order-pricing";
import { orderCode, invoiceCode } from "@/app/(customer-facing)/lib/code";

const schema = z.object({
  productIds: z.array(z.string().uuid()).min(1),
  durationKind: z.enum(["week", "2weeks", "month", "months", "year"]),
  durationN: z.number().int().positive().optional(),
  deliveryTime: z.string().min(1),
  startsAt: z.coerce.date(),
  notes: z.record(z.string(), z.string()).optional(), // productId -> note
});

const FEES = 0;

// POST /api/orders — create an order (public; requires customer cookie)
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) {
      return errorResponse("Please save your customer info first", 401);
    }

    const body = schema.parse(await req.json());

    const items = await db
      .select()
      .from(products)
      .where(and(inArray(products.id, body.productIds), eq(products.status, "active")));
    if (items.length === 0) return errorResponse("No valid products", 422);

    // Promo is applied to products directly — use the ordered product's promo.
    let promo = null as typeof promos.$inferSelect | null;
    const promoIds = [
      ...new Set(items.map((i) => i.promoId).filter((x): x is string => !!x)),
    ];
    if (promoIds.length) {
      const [p] = await db
        .select()
        .from(promos)
        .where(and(inArray(promos.id, promoIds), eq(promos.status, "active")))
        .limit(1);
      promo = p ?? null;
    }

    const { total } = computeOrderTotal(
      items.map((i) => i.price),
      FEES,
      promo,
    );

    const days = durationToDays(body.durationKind, body.durationN);
    const endsAt = new Date(body.startsAt.getTime() + days * 24 * 60 * 60 * 1000);

    const order = await db.transaction(async (tx) => {
      const [o] = await tx
        .insert(orders)
        .values({
          code: orderCode(),
          customerId,
          createdBy: customerId,
          status: "pending",
          startsAt: body.startsAt,
          endsAt,
          deliveryTime: body.deliveryTime,
          fees: FEES,
          total,
          promoId: promo?.id ?? null,
        })
        .returning();

      await tx.insert(orderItems).values(
        items.map((i) => ({
          orderId: o.id,
          productId: i.id,
          note: body.notes?.[i.id],
        })),
      );

      const invCode = invoiceCode();
      await tx.insert(payments).values({
        code: invCode,
        orderId: o.id,
        createdBy: customerId,
        status: "pending",
        total,
        expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });

      return { order: o, invoiceCode: invCode };
    });

    return created({ invoiceCode: order.invoiceCode });
  });
}
