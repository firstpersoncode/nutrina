import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { fulfillmentCode } from "@/app/(operational-dashboard)/lib/code";
import { markPaymentPaid } from "@/app/(operational-dashboard)/api/admin/payments/repositories/payments";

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

    const row = await markPaymentPaid(
      id,
      fulfillmentCode(),
      { objectKey: body.key, fileName: body.fileName, contentType: body.contentType },
      admin.sub,
    );

    if (!row) return errorResponse("Payment not found or not pending", 409);
    return ok(row);
  });
}
