import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { courierCoordinates } from "@/db/schema";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { created, handle } from "@/app/(delivery-dashboard)/lib/http";

const schema = z.object({
  lat: z.number(),
  lng: z.number(),
  province: z.string().optional(),
  city: z.string().optional(),
});

// POST /api/courier/location — record the courier's current device location.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const courier = await requireCourier();
    const body = schema.parse(await req.json());

    const [row] = await db
      .insert(courierCoordinates)
      .values({
        courierId: courier.sub,
        lat: body.lat,
        lng: body.lng,
        province: body.province,
        city: body.city,
      })
      .returning({ id: courierCoordinates.id });

    return created({ id: row.id });
  });
}
