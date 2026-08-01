import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { receiptCode } from "@/app/(operational-dashboard)/lib/code";
import { markRefundRefunded } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refunds";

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

    const row = await markRefundRefunded(
      id,
      receiptCode(),
      { objectKey: body.key, fileName: body.fileName, contentType: body.contentType },
      admin.sub,
    );

    if (!row) return errorResponse("Refund not found or not in requested state", 409);
    return ok(row);
  });
}
