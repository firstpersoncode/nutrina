import "server-only";
import bcrypt from "bcryptjs";
import { and, desc, eq, gt, isNull, lt } from "drizzle-orm";
import { db } from "@/db";
import { otps, otpRequests } from "@/db/schema";

export type OtpPurpose = "courier_signin" | "refund_request";

const MAX_ATTEMPTS = 5;

/** Queue an OTP request (admin approves + delivers manually). */
export async function createOtpRequest(params: {
  phone: string;
  purpose: OtpPurpose;
  refId?: string;
  label?: string;
}): Promise<{ id: string }> {
  const [row] = await db
    .insert(otpRequests)
    .values({
      phone: params.phone,
      purpose: params.purpose,
      refId: params.refId,
      label: params.label,
      status: "pending",
    })
    .returning({ id: otpRequests.id });
  return { id: row.id };
}

/** Verify the latest valid OTP for phone+purpose; locks after MAX_ATTEMPTS. */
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
