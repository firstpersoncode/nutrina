import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers, courierCoordinates } from "@/db/schema";

export interface CourierRow {
  id: string;
  name: string;
  phone: string;
}

export async function findCourierByPhone(phone: string): Promise<CourierRow | null> {
  const [row] = await db
    .select({ id: couriers.id, name: couriers.name, phone: couriers.phone })
    .from(couriers)
    .where(eq(couriers.phone, phone))
    .limit(1);
  return row ?? null;
}

export async function findCourierById(id: string): Promise<CourierRow | null> {
  const [row] = await db
    .select({ id: couriers.id, name: couriers.name, phone: couriers.phone })
    .from(couriers)
    .where(eq(couriers.id, id))
    .limit(1);
  return row ?? null;
}

export async function updateCourierName(id: string, name: string): Promise<CourierRow | null> {
  const [row] = await db
    .update(couriers)
    .set({ name })
    .where(eq(couriers.id, id))
    .returning({ id: couriers.id, name: couriers.name, phone: couriers.phone });
  return row ?? null;
}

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
