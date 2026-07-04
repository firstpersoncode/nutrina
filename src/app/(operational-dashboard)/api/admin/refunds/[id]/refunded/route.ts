import { NextRequest } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { receipts, refundProofs, refunds } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { receiptCode } from "@/app/(operational-dashboard)/lib/code";

const schema = z.object({
  key: z.string().min(1),
  fileName: z.string().optional(),
  contentType: z.string().optional(),
});

// POST /api/admin/refunds/:id/refunded — admin approves the refund with a proof
// image. Marks the refund "refunded", opens the receipt, and stores the proof.
// Mirrors the payment "paid" flow (payment→refund, fulfillment→receipt,
// payment proof→refund proof). [id] carries the refund CODE.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;
    const body = schema.parse(await req.json());

    const row = await db.transaction(async (tx) => {
      const now = new Date();
      const [refunded] = await tx
        .update(refunds)
        .set({ status: "refunded", refundAt: now, refundBy: admin.sub })
        .where(and(eq(refunds.code, id), eq(refunds.status, "requested")))
        .returning();
      if (!refunded) return null;

      // One receipt per order.
      let [rc] = await tx
        .select({ id: receipts.id })
        .from(receipts)
        .where(eq(receipts.orderId, refunded.orderId))
        .limit(1);
      if (!rc) {
        [rc] = await tx
          .insert(receipts)
          .values({ code: receiptCode(), orderId: refunded.orderId, status: "active" })
          .returning({ id: receipts.id });
      }

      // Store the refund proof, tied to the receipt.
      await tx.insert(refundProofs).values({
        receiptId: rc.id,
        refundId: refunded.id,
        objectKey: body.key,
        fileName: body.fileName,
        contentType: body.contentType,
        uploadedBy: admin.sub,
      });

      return refunded;
    });

    if (!row) return errorResponse("Refund not found or not in requested state", 409);
    return ok(row);
  });
}
