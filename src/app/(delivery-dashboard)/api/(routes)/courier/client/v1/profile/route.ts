import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { getProfile, updateProfile } from "@/app/(delivery-dashboard)/api/repositories/profile";

const schema = z.object({ name: z.string().min(1, "name required") });

export async function GET() {
  return handle(async () => {
    const courier = await requireCourier();
    const row = await getProfile(courier.sub);
    if (!row) return errorResponse("Courier not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest) {
  return handle(async () => {
    const courier = await requireCourier();
    const body = schema.parse(await req.json());
    const row = await updateProfile(courier.sub, body.name);
    if (!row) return errorResponse("Courier not found", 404);
    return ok(row);
  });
}
