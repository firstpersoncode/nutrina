import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  deleteCourier,
  getCourier,
  updateCourier,
} from "@/app/(operational-dashboard)/api/admin/couriers/repositories/couriers";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().min(5).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(1);
    const { id } = await params;
    const row = await getCourier(id);
    if (!row) return errorResponse("Courier not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(1);
    const { id } = await params;
    const body = updateSchema.parse(await req.json());
    const row = await updateCourier(id, body);
    if (!row) return errorResponse("Courier not found", 404);
    return ok(row);
  });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(9); // level > 8
    const { id } = await params;
    const row = await deleteCourier(id);
    if (!row) return errorResponse("Courier not found", 404);
    return noContent();
  });
}
