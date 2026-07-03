import "server-only";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import { getSession } from "@/app/(delivery-dashboard)/lib/auth";

export interface CurrentCourier {
  id: string;
  name: string;
  phone: string;
}

export async function getCurrentCourier(): Promise<CurrentCourier | null> {
  const s = await getSession();
  if (!s || s.role !== "courier") return null;
  const [courier] = await db
    .select()
    .from(couriers)
    .where(eq(couriers.id, s.sub))
    .limit(1);
  return courier
    ? { id: courier.id, name: courier.name, phone: courier.phone }
    : null;
}

export async function requireCourierPage(
  currentPath: string,
): Promise<CurrentCourier> {
  const courier = await getCurrentCourier();
  if (!courier) {
    redirect(`/courier/sign-in?redirect=${encodeURIComponent(currentPath)}`);
  }
  return courier;
}
