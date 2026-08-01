import { NextRequest } from "next/server";
import { z } from "zod";
import { created, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import {
  createOrderWithInvoice,
  type PromoRow,
} from "@/app/(customer-facing)/api/customer/orders/repositories/orders";
import { computeOrderTotal, durationToDays } from "../lib/order-pricing";
import { orderCode, invoiceCode } from "../lib/code";
import { findActiveProductsByIds } from "@/app/(customer-facing)/api/customer/products/repositories/products";
import { findActivePromoByIds } from "@/app/(customer-facing)/api/customer/promos/repositories/promos";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";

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

    const items = await findActiveProductsByIds(body.productIds);
    if (items.length === 0) return errorResponse("No valid products", 422);

    // Promo is applied to products directly — use the ordered product's promo.
    let promo: PromoRow | null = null;
    const promoIds = [
      ...new Set(items.map((i) => i.promoId).filter((x): x is string => !!x)),
    ];
    if (promoIds.length) {
      promo = await findActivePromoByIds(promoIds);
    }

    const { total } = computeOrderTotal(
      items.map((i) => i.price),
      FEES,
      promo,
    );

    const days = durationToDays(body.durationKind, body.durationN);
    const endsAt = new Date(body.startsAt.getTime() + days * 24 * 60 * 60 * 1000);

    const order = await createOrderWithInvoice({
      code: orderCode(),
      customerId,
      startsAt: body.startsAt,
      endsAt,
      deliveryTime: body.deliveryTime,
      fees: FEES,
      total,
      promoId: promo?.id ?? null,
      items: items.map((i) => ({
        productId: i.id,
        note: body.notes?.[i.id],
      })),
      invoiceCode: invoiceCode(),
      invoiceTotal: total,
      invoiceExpiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    // New order/invoice: purge the cached (non-existent) order lookup and the
    // customer's cached record so the invoice appears immediately.
    await revalidate({
      tags: [
        cacheTags.order(order.invoiceCode),
        cacheTags.customer(customerId),
      ],
    });
    return created({ invoiceCode: order.invoiceCode });
  });
}
