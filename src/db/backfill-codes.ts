import "dotenv/config";
import { eq, isNull } from "drizzle-orm";
import { db } from "./index";
import { products, orders, payments, refunds, deliveries, fulfillments } from "./schema";
import {
  productCode, orderCode, invoiceCode, refundCode, deliveryCode, fulfillmentCode,
} from "./codes";

// One-time: assign user-facing codes to rows created before the code columns.
async function main() {
  const p = await db.select({ id: products.id }).from(products).where(isNull(products.code));
  for (const r of p) await db.update(products).set({ code: productCode() }).where(eq(products.id, r.id));

  const o = await db.select({ id: orders.id }).from(orders).where(isNull(orders.code));
  for (const r of o) await db.update(orders).set({ code: orderCode() }).where(eq(orders.id, r.id));

  const pay = await db.select({ id: payments.id }).from(payments).where(isNull(payments.code));
  for (const r of pay) await db.update(payments).set({ code: invoiceCode() }).where(eq(payments.id, r.id));

  const rf = await db.select({ id: refunds.id }).from(refunds).where(isNull(refunds.code));
  for (const r of rf) await db.update(refunds).set({ code: refundCode() }).where(eq(refunds.id, r.id));

  const dl = await db.select({ id: deliveries.id }).from(deliveries).where(isNull(deliveries.code));
  for (const r of dl) await db.update(deliveries).set({ code: deliveryCode() }).where(eq(deliveries.id, r.id));

  const ff = await db.select({ id: fulfillments.id }).from(fulfillments).where(isNull(fulfillments.code));
  for (const r of ff) await db.update(fulfillments).set({ code: fulfillmentCode() }).where(eq(fulfillments.id, r.id));

  console.log(`Backfilled: products=${p.length} orders=${o.length} payments=${pay.length} refunds=${rf.length} deliveries=${dl.length} fulfillments=${ff.length}`);
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
