import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getRefund } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refunds";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(3);
    const { id } = await params;
    const row = await getRefund(id);
    if (!row) return errorResponse("Refund not found", 404);
    return ok(row);
  });
}
