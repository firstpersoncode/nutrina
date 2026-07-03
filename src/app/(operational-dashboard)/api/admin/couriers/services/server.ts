import "server-only";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  buildCourierListQuery,
  type CourierListInput,
} from "../lib/courier-query";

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
