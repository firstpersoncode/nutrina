import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getFulfillmentDetail } from "@/app/(operational-dashboard)/api/admin/fulfillments/repositories/fulfillments";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(2);
    const { id } = await params;
    const row = await getFulfillmentDetail(id);
    if (!row) return errorResponse("Fulfillment not found", 404);
    return ok(row);
  });
}
