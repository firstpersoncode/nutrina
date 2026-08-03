import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { finishDelivery } from "@/app/(operational-dashboard)/api/admin/deliveries/repositories/deliveries";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/deliveries/:id/finish — only if delivered_at is set
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(2);
    const { id } = await params;

    const row = await finishDelivery(id, admin.sub);

    if (!row) {
      return errorResponse(
        "Delivery not found, not yet delivered, or already closed",
        409,
      );
    }
    return ok(row);
  });
}
