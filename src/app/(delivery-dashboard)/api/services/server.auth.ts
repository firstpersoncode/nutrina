import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "@/app/(delivery-dashboard)/lib/auth";
import { findCourierById } from "@/app/(delivery-dashboard)/api/repositories/auth";

export interface CurrentCourier {
  id: string;
  name: string;
  phone: string;
}

export async function getCurrentCourier(): Promise<CurrentCourier | null> {
  const s = await getSession();
  if (!s || s.role !== "courier") return null;
  const courier = await findCourierById(s.sub);
  return courier ?? null;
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
