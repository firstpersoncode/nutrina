import "server-only";
import { count, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { otpRequests } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";

export type OtpRequestRow = typeof otpRequests.$inferSelect;

const STATUSES = ["pending", "approved", "rejected"] as const;

export interface OtpRequestListInput {
  page: number;
  pageSize: number;
  filters?: { status?: string };
}

export async function listOtpRequests(
  input: OtpRequestListInput,
): Promise<Paginated<OtpRequestRow>> {
  const status = input.filters?.status;
  // Default view: pending requests awaiting action.
  const where = (
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(otpRequests.status, status as (typeof STATUSES)[number])
      : eq(otpRequests.status, "pending")
  ) as SQL;

  const rows = await db
    .select()
    .from(otpRequests)
    .where(where)
    .orderBy(desc(otpRequests.createdAt))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(otpRequests)
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}
