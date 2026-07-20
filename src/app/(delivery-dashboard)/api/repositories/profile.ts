import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import { findCourierById, updateCourierName, type CourierRow } from "./auth";

export type { CourierRow };

export const getProfile = findCourierById;

export async function updateProfile(id: string, name: string): Promise<CourierRow | null> {
  return updateCourierName(id, name);
}
