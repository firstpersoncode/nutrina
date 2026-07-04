import { NextRequest } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { fulfillments, orders, paymentProofs, payments } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { fulfillmentCode } from "@/app/(operational-dashboard)/lib/code";

const schema = z.object({
  key: z.string().min(1),
  fileName: z.string().optional(),
  contentType: z.string().optional(),
});

// POST /api/admin/payments/:id/paid — admin verifies transfer with a proof image.
// Marks the payment paid, opens the fulfillment, and stores the proof (R2 url).
// [id] carries the invoice (payment) CODE.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;
    const body = schema.parse(await req.json());

    const row = await db.transaction(async (tx) => {
      const [paid] = await tx
        .update(payments)
        .set({ status: "paid", paidAt: new Date(), paymentProof: body.key })
        .where(and(eq(payments.code, id), eq(payments.status, "pending")))
        .returning();
      if (!paid) return null;

      // One fulfillment per order.
      let [ff] = await tx
        .select({ id: fulfillments.id })
        .from(fulfillments)
        .where(eq(fulfillments.orderId, paid.orderId))
        .limit(1);
      if (!ff) {
        [ff] = await tx
          .insert(fulfillments)
          .values({ code: fulfillmentCode(), orderId: paid.orderId, status: "active" })
          .returning({ id: fulfillments.id });
        // Fulfillment issued → order becomes active.
        await tx
          .update(orders)
          .set({ status: "active" })
          .where(and(eq(orders.id, paid.orderId), eq(orders.status, "pending")));
      }

      // Store the payment proof, tied to the fulfillment.
      await tx.insert(paymentProofs).values({
        fulfillmentId: ff.id,
        paymentId: paid.id,
        objectKey: body.key,
        fileName: body.fileName,
        contentType: body.contentType,
        uploadedBy: admin.sub,
      });

      return paid;
    });

    if (!row) return errorResponse("Payment not found or not pending", 409);
    return ok(row);
  });
}
