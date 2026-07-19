import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { createCourier, listCouriers } from "@/app/(operational-dashboard)/api/repositories/couriers";

const createSchema = z.object({
  name: z.string().min(1, "name required"),
  phone: z.string().min(5, "phone required"),
});

// GET /api/admin/client/v1/couriers
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(1);
    const params = parseListParams(req.url);

    const result = await listCouriers(params);

    return ok(result);
  });
}

// POST /api/admin/client/v1/couriers
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(1);
    const body = createSchema.parse(await req.json());
    const row = await createCourier(body);
    return created(row);
  });
}
