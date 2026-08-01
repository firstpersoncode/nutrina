import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getReceiptDetail } from "@/app/(operational-dashboard)/api/admin/receipts/repositories/receipts";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(3);
    const { id } = await params;
    const row = await getReceiptDetail(id);
    if (!row) return errorResponse("Receipt not found", 404);
    return ok(row);
  });
}
