import "server-only";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { otps, otpRequests } from "@/db/schema";

export type OtpPurpose = "courier_signin" | "refund_request";

const OTP_TTL_MS = 5 * 60 * 1000;

function generateCode(): string {
  return String(100000 + randomInt(900000));
}

/**
 * Admin approves a request: generate a code, store it hashed in `otps`, mark the
 * request approved, return the PLAINTEXT code once for manual delivery.
 */
export async function approveOtpRequest(params: {
  requestId: string;
  adminId: string;
  now?: number;
}): Promise<{ phone: string; code: string; purpose: OtpPurpose } | null> {
  const now = params.now ?? Date.now();
  const [req] = await db
    .select()
    .from(otpRequests)
    .where(and(eq(otpRequests.id, params.requestId), eq(otpRequests.status, "pending")))
    .limit(1);
  if (!req) return null;

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 10);
  await db.insert(otps).values({
    phone: req.phone,
    codeHash,
    purpose: req.purpose,
    refId: req.refId,
    expiresAt: new Date(now + OTP_TTL_MS),
  });
  await db
    .update(otpRequests)
    .set({ status: "approved", approvedAt: new Date(now), approvedBy: params.adminId })
    .where(eq(otpRequests.id, req.id));

  return { phone: req.phone, code, purpose: req.purpose as OtpPurpose };
}

export async function rejectOtpRequest(requestId: string): Promise<boolean> {
  const [row] = await db
    .update(otpRequests)
    .set({ status: "rejected" })
    .where(and(eq(otpRequests.id, requestId), eq(otpRequests.status, "pending")))
    .returning({ id: otpRequests.id });
  return !!row;
}

export function otpMessage(code: string): string {
  return `Your Nutrina verification code is ${code}. It expires in 5 minutes. Do not share it with anyone.`;
}

export function whatsappLink(phone: string, code: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(otpMessage(code))}`;
}
