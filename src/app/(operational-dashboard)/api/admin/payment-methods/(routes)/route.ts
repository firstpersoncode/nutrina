import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  createPaymentMethod,
  listPaymentMethods,
} from "@/app/(operational-dashboard)/api/admin/payment-methods/repositories/payment-methods";

const createSchema = z.object({
  bankName: z.string().min(1),
  accountName: z.string().min(1),
  accountNumber: z.string().min(1),
  note: z.string().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

// GET /api/admin/payment-methods — level 3
export async function GET() {
  return handle(async () => {
    await requireAdmin(3);
    const rows = await listPaymentMethods();
    return ok(rows);
  });
}

// POST /api/admin/payment-methods
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(3);
    const body = createSchema.parse(await req.json());
    const row = await createPaymentMethod(body);
    return created(row);
  });
}
