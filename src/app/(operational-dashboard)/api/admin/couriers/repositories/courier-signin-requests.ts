import "server-only";
import { and, count, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { courierSigninRequests } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { issueCode } from "@/app/(operational-dashboard)/api/admin/otps/repositories/otps";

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

export async function approveCourierSigninRequest(params: {
  requestId: string;
  adminId: string;
  now?: number;
}): Promise<{ phone: string; code: string } | null> {
  const now = params.now ?? Date.now();
  const [req] = await db
    .select()
    .from(courierSigninRequests)
    .where(
      and(
        eq(courierSigninRequests.id, params.requestId),
        eq(courierSigninRequests.status, "pending"),
      ),
    )
    .limit(1);
  if (!req) return null;

  const code = await issueCode({ phone: req.phone, purpose: "courier_signin", now });
  await db
    .update(courierSigninRequests)
    .set({ status: "approved", approvedAt: new Date(now), approvedBy: params.adminId })
    .where(eq(courierSigninRequests.id, req.id));

  return { phone: req.phone, code };
}

export async function rejectCourierSigninRequest(requestId: string): Promise<boolean> {
  const [row] = await db
    .update(courierSigninRequests)
    .set({ status: "rejected" })
    .where(
      and(
        eq(courierSigninRequests.id, requestId),
        eq(courierSigninRequests.status, "pending"),
      ),
    )
    .returning({ id: courierSigninRequests.id });
  return !!row;
}
