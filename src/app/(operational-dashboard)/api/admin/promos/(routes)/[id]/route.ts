import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  getPromo,
  updatePromo,
  countActiveOrdersByPromo,
  deletePromo,
} from "@/app/(operational-dashboard)/api/admin/promos/repositories/promos";
import { promoWriteSchema } from "../../lib/schema";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const row = await getPromo(id);
    if (!row) return errorResponse("Promo not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const body = promoWriteSchema.partial().parse(await req.json());
    const row = await updatePromo(id, body);
    if (!row) return errorResponse("Promo not found", 404);
    return ok(row);
  });
}

// Cannot delete if applied to any active/pending order.
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(9);
    const { id } = await params;

    const activeRefs = await countActiveOrdersByPromo(id);

    if (activeRefs > 0) {
      return errorResponse(
        "Cannot delete: promo is applied to active orders",
        409,
      );
    }

    const row = await deletePromo(id);
    if (!row) return errorResponse("Promo not found", 404);
    return noContent();
  });
}
