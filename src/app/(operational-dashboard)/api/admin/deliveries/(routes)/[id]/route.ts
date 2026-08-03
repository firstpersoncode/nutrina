import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getDelivery } from "@/app/(operational-dashboard)/api/admin/deliveries/repositories/deliveries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(2);
    const { id } = await params;
    const row = await getDelivery(id);
    if (!row) return errorResponse("Delivery not found", 404);
    return ok(row);
  });
}
