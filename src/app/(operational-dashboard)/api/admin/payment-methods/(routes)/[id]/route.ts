import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  deletePaymentMethod,
  updatePaymentMethod,
} from "@/app/(operational-dashboard)/api/admin/payment-methods/repositories/payment-methods";

const updateSchema = z.object({
  bankName: z.string().min(1).optional(),
  accountName: z.string().min(1).optional(),
  accountNumber: z.string().min(1).optional(),
  note: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(3);
    const { id } = await params;
    const body = updateSchema.parse(await req.json());
    const row = await updatePaymentMethod(id, body);
    if (!row) return errorResponse("Payment method not found", 404);
    return ok(row);
  });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(3);
    const { id } = await params;
    const row = await deletePaymentMethod(id);
    if (!row) return errorResponse("Payment method not found", 404);
    return noContent();
  });
}
