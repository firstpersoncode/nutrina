import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { finishPayment } from "@/app/(operational-dashboard)/api/admin/payments/repositories/payments";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/payments/:id/finish — finish invoice (only if paid)
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;

    const row = await finishPayment(id, admin.sub);

    if (!row) {
      return errorResponse("Payment not found or not in paid state", 409);
    }
    return ok(row);
  });
}
