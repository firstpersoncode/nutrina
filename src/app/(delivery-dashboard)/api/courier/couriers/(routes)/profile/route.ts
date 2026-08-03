import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import {
  findCourierById,
  updateCourierName,
} from "@/app/(delivery-dashboard)/api/courier/couriers/repositories/couriers";

const schema = z.object({ name: z.string().min(1, "name required") });

// GET /api/courier/couriers/profile — current courier profile
export async function GET() {
  return handle(async () => {
    const courier = await requireCourier();
    const row = await findCourierById(courier.sub);
    if (!row) return errorResponse("Courier not found", 404);
    return ok(row);
  });
}

// PATCH /api/courier/couriers/profile — update courier name
export async function PATCH(req: NextRequest) {
  return handle(async () => {
    const courier = await requireCourier();
    const body = schema.parse(await req.json());
    const row = await updateCourierName(courier.sub, body.name);
    if (!row) return errorResponse("Courier not found", 404);
    return ok(row);
  });
}
