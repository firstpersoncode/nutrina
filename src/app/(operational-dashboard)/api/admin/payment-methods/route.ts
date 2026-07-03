import { NextRequest } from "next/server";
import { z } from "zod";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { paymentMethods } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok } from "@/app/(operational-dashboard)/lib/http";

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
    const rows = await db
      .select()
      .from(paymentMethods)
      .orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.createdAt));
    return ok(rows);
  });
}

// POST /api/admin/payment-methods
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(3);
    const body = createSchema.parse(await req.json());
    const [row] = await db.insert(paymentMethods).values(body).returning();
    return created(row);
  });
}
