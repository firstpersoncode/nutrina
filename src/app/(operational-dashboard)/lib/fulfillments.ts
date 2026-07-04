import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { fulfillments } from "@/db/schema";

/** Full fulfillment aggregate for the admin fulfillment detail (by code). */
export async function getFulfillmentDetail(code: string) {
  return db.query.fulfillments.findFirst({
    where: eq(fulfillments.code, code),
    with: {
      order: { with: { customer: true } },
      paymentProofs: true,
    },
  });
}

export type FulfillmentDetail = Awaited<ReturnType<typeof getFulfillmentDetail>>;
