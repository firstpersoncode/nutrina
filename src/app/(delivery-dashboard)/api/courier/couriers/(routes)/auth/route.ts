import { clearSessionCookie, getSession } from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { findCourierById } from "@/app/(delivery-dashboard)/api/courier/couriers/repositories/couriers";

// GET /api/courier/couriers/auth — current session courier
export async function GET() {
  return handle(async () => {
    const s = await getSession();
    if (!s || s.role !== "courier") return errorResponse("UNAUTHENTICATED", 401);
    const courier = await findCourierById(s.sub);
    if (!courier) return errorResponse("UNAUTHENTICATED", 401);
    return ok(courier);
  });
}

// DELETE /api/courier/couriers/auth — sign out
export async function DELETE() {
  return handle(async () => {
    await clearSessionCookie();
    return ok({ success: true });
  });
}
