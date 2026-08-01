import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { prepareDelivery } from "@/app/(operational-dashboard)/api/admin/deliveries/repositories/deliveries";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/deliveries/:id/prepare — set prepared_at
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(2);
    const { id } = await params;

    const row = await prepareDelivery(id);

    if (!row) {
      return errorResponse("Delivery not found or not in pending state", 409);
    }
    return ok(row);
  });
}
