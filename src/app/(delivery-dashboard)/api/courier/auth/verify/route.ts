import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { verifyOtp } from "@/app/(delivery-dashboard)/lib/otp";
import { setSessionCookie, signSession } from "@/app/(delivery-dashboard)/lib/auth";

const schema = z.object({ phone: z.string().min(5), code: z.string().min(4) });

// POST /api/courier/auth/verify — verify OTP, start courier session
export async function POST(req: NextRequest) {
  return handle(async () => {
    const { phone, code } = schema.parse(await req.json());

    const [courier] = await db
      .select()
      .from(couriers)
      .where(eq(couriers.phone, phone))
      .limit(1);
    if (!courier) return errorResponse("Invalid phone or code", 401);

    const valid = await verifyOtp({ phone, purpose: "courier_signin", code });
    if (!valid) return errorResponse("Invalid or expired code", 401);

    const token = await signSession({
      sub: courier.id,
      role: "courier",
      name: courier.name,
    });
    await setSessionCookie(token);

    return ok({ id: courier.id, name: courier.name });
  });
}
