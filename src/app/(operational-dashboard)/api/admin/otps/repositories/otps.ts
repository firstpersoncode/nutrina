import "server-only";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { db } from "@/db";
import { otps } from "@/db/schema";
import type { OtpPurpose } from "@/app/(operational-dashboard)/lib/otp";

const OTP_TTL_MS = 5 * 60 * 1000;

function generateCode(): string {
  return String(100000 + randomInt(900000));
}

export async function issueCode(params: {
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
