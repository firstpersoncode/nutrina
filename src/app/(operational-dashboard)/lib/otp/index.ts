import "server-only";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { otps, courierSigninRequests, customerRefundRequests } from "@/db/schema";

export type OtpPurpose = "courier_signin" | "refund_request";

const OTP_TTL_MS = 5 * 60 * 1000;

function generateCode(): string {
  return String(100000 + randomInt(900000));
}

/** Issue a code for an approved request: hash into `otps`, return plaintext. */
async function issueCode(params: {
  phone: string;
  purpose: OtpPurpose;
  refId?: string | null;
  now: number;
}): Promise<string> {
  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 10);
  await db.insert(otps).values({
    phone: params.phone,
    codeHash,
    purpose: params.purpose,
    refId: params.refId ?? null,
    expiresAt: new Date(params.now + OTP_TTL_MS),
  });
  return code;
}

/**
 * Admin approves a COURIER SIGN-IN request: generate a code, store it hashed in
 * `otps`, mark the request approved, return the PLAINTEXT code once.
 */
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

/**
 * Admin approves a CUSTOMER REFUND request: generate a code (bound to the order
 * via refId), store it hashed in `otps`, mark the request approved.
 */
export async function approveCustomerRefundRequest(params: {
  requestId: string;
  adminId: string;
  now?: number;
}): Promise<{ phone: string; code: string } | null> {
  const now = params.now ?? Date.now();
  const [req] = await db
    .select()
    .from(customerRefundRequests)
    .where(
      and(
        eq(customerRefundRequests.id, params.requestId),
        eq(customerRefundRequests.status, "pending"),
      ),
    )
    .limit(1);
  if (!req) return null;

  const code = await issueCode({
    phone: req.phone,
    purpose: "refund_request",
    refId: req.orderId,
    now,
  });
  await db
    .update(customerRefundRequests)
    .set({ status: "approved", approvedAt: new Date(now), approvedBy: params.adminId })
    .where(eq(customerRefundRequests.id, req.id));

  return { phone: req.phone, code };
}

export async function rejectCustomerRefundRequest(requestId: string): Promise<boolean> {
  const [row] = await db
    .update(customerRefundRequests)
    .set({ status: "rejected" })
    .where(
      and(
        eq(customerRefundRequests.id, requestId),
        eq(customerRefundRequests.status, "pending"),
      ),
    )
    .returning({ id: customerRefundRequests.id });
  return !!row;
}

export function otpMessage(code: string): string {
  return `Your Nutrina verification code is ${code}. It expires in 5 minutes. Do not share it with anyone.`;
}

export function whatsappLink(phone: string, code: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(otpMessage(code))}`;
}
