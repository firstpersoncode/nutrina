import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";

const schema = z.object({ name: z.string().min(1, "name required") });

export async function GET() {
  return handle(async () => {
    const courier = await requireCourier();
    const [row] = await db
      .select()
      .from(couriers)
      .where(eq(couriers.id, courier.sub))
      .limit(1);
    if (!row) return errorResponse("Courier not found", 404);
    return ok({ id: row.id, name: row.name, phone: row.phone });
  });
}

// PATCH — courier may update name only (phone is immutable).
export async function PATCH(req: NextRequest) {
  return handle(async () => {
    const courier = await requireCourier();
    const body = schema.parse(await req.json());
    const [row] = await db
      .update(couriers)
      .set({ name: body.name })
      .where(eq(couriers.id, courier.sub))
      .returning();
    return ok({ id: row.id, name: row.name, phone: row.phone });
  });
}
