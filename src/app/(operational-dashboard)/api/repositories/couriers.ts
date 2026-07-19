import "server-only";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  buildCourierListQuery,
  type CourierListInput,
} from "./courier-query";

export type CourierRow = typeof couriers.$inferSelect;

export async function listCouriers(
  input: CourierListInput,
): Promise<Paginated<CourierRow>> {
  const plan = buildCourierListQuery(input);
  const rows = await db
    .select()
    .from(couriers)
    .where(plan.where)
    .orderBy(plan.orderBy)
    .limit(plan.limit)
    .offset(plan.offset);
  const [{ value: total }] = await db
    .select({ value: count() })
    .from(couriers)
    .where(plan.where);
  return paginated(rows, total, input.page, input.pageSize);
}

export async function getCourier(id: string): Promise<CourierRow | undefined> {
  const [row] = await db
    .select()
    .from(couriers)
    .where(eq(couriers.id, id))
    .limit(1);
  return row;
}

export async function createCourier(input: {
  name: string;
  phone: string;
}): Promise<CourierRow> {
  const [row] = await db.insert(couriers).values(input).returning();
  return row;
}

export async function updateCourier(
  id: string,
  body: Partial<Pick<CourierRow, "name" | "phone">>,
): Promise<CourierRow | undefined> {
  const [row] = await db
    .update(couriers)
    .set(body)
    .where(eq(couriers.id, id))
    .returning();
  return row;
}

export async function deleteCourier(
  id: string,
): Promise<{ id: string } | undefined> {
  const [row] = await db
    .delete(couriers)
    .where(eq(couriers.id, id))
    .returning({ id: couriers.id });
  return row;
}
