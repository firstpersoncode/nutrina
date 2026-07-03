import { eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import {
  clearSessionCookie,
  getSession,
} from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";

// GET /api/courier/auth — current courier
export async function GET() {
  return handle(async () => {
    const s = await getSession();
    if (!s || s.role !== "courier") return errorResponse("UNAUTHENTICATED", 401);
    const [courier] = await db
      .select()
      .from(couriers)
      .where(eq(couriers.id, s.sub))
      .limit(1);
    if (!courier) return errorResponse("UNAUTHENTICATED", 401);
    return ok({ id: courier.id, name: courier.name, phone: courier.phone });
  });
}

// DELETE /api/courier/auth — sign out
export async function DELETE() {
  return handle(async () => {
    await clearSessionCookie();
    return ok({ success: true });
  });
}
