import "server-only";
import bcrypt from "bcryptjs";
import { and, desc, eq, gt, isNull, lt } from "drizzle-orm";
import { db } from "@/db";
import { otps, customerRefundRequests } from "@/db/schema";

export type OtpPurpose = "courier_signin" | "refund_request";

const MAX_ATTEMPTS = 5;

/** Queue a customer refund OTP request (admin approves + delivers manually). */
export async function createCustomerRefundRequest(params: {
  phone: string;
  orderId: string;
  customerId?: string;
  label?: string;
  reason?: string;
  bankName?: string;
  bankAccount?: string;
  bankAccountName?: string;
}): Promise<{ id: string }> {
  const [row] = await db
    .insert(customerRefundRequests)
    .values({
      phone: params.phone,
      orderId: params.orderId,
      customerId: params.customerId,
      label: params.label,
      reason: params.reason,
      bankName: params.bankName,
      bankAccount: params.bankAccount,
      bankAccountName: params.bankAccountName,
      status: "pending",
    })
    .returning({ id: customerRefundRequests.id });
  return { id: row.id };
}

export async function verifyOtp(params: {
  phone: string;
  purpose: OtpPurpose;
  code: string;
  refId?: string;
  now?: number;
}): Promise<boolean> {
  const now = params.now ?? Date.now();
  const rows = await db
    .select()
    .from(otps)
    .where(
      and(
        eq(otps.phone, params.phone),
        eq(otps.purpose, params.purpose),
        isNull(otps.consumedAt),
        gt(otps.expiresAt, new Date(now)),
        lt(otps.attempts, MAX_ATTEMPTS),
      ),
    )
    .orderBy(desc(otps.createdAt))
    .limit(1);

  const otp = rows[0];
  if (!otp) return false;
  if (params.refId && otp.refId && otp.refId !== params.refId) return false;

  const okMatch = await bcrypt.compare(params.code, otp.codeHash);
  if (!okMatch) {
    const attempts = otp.attempts + 1;
    await db
      .update(otps)
      .set({ attempts, consumedAt: attempts >= MAX_ATTEMPTS ? new Date(now) : otp.consumedAt })
      .where(eq(otps.id, otp.id));
    return false;
  }

  await db.update(otps).set({ consumedAt: new Date(now) }).where(eq(otps.id, otp.id));
  return true;
}
