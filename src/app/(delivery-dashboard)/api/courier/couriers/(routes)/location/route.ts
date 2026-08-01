import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { created, handle } from "@/app/(delivery-dashboard)/lib/http";
import { recordCourierLocation } from "@/app/(delivery-dashboard)/api/courier/couriers/repositories/couriers";

const schema = z.object({
  lat: z.number(),
  lng: z.number(),
  province: z.string().optional(),
  city: z.string().optional(),
});

// POST /api/courier/couriers/location — record lat/lng
export async function POST(req: NextRequest) {
  return handle(async () => {
    const courier = await requireCourier();
    const body = schema.parse(await req.json());
    const { id } = await recordCourierLocation({
      courierId: courier.sub,
      lat: body.lat,
      lng: body.lng,
      province: body.province,
      city: body.city,
    });
    return created({ id });
  });
}
