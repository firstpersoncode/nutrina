import "server-only";
import { db } from "@/db";
import { courierCoordinates } from "@/db/schema";

export async function recordCourierLocation(input: {
  courierId: string;
  lat: number;
  lng: number;
  province?: string;
  city?: string;
}): Promise<{ id: string }> {
  const [row] = await db
    .insert(courierCoordinates)
    .values({
      courierId: input.courierId,
      lat: input.lat,
      lng: input.lng,
      province: input.province,
      city: input.city,
    })
    .returning({ id: courierCoordinates.id });
  return { id: row.id };
}
