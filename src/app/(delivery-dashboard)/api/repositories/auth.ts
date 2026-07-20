import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";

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
