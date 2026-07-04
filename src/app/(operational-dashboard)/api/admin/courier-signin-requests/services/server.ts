import "server-only";
import { count, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { courierSigninRequests } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";

export type CourierSigninRequestRow = typeof courierSigninRequests.$inferSelect;

const STATUSES = ["pending", "approved", "rejected"] as const;

export interface CourierSigninRequestListInput {
  page: number;
  pageSize: number;
  filters?: { status?: string };
}

export async function listCourierSigninRequests(
  input: CourierSigninRequestListInput,
): Promise<Paginated<CourierSigninRequestRow>> {
  const status = input.filters?.status;
  // Default view: pending requests awaiting action.
  const where = (
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(courierSigninRequests.status, status as (typeof STATUSES)[number])
      : eq(courierSigninRequests.status, "pending")
  ) as SQL;

  const rows = await db
    .select()
    .from(courierSigninRequests)
    .where(where)
    .orderBy(desc(courierSigninRequests.createdAt))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(courierSigninRequests)
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}
