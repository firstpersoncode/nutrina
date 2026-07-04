import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import { handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { createCourierSigninRequest } from "@/app/(delivery-dashboard)/lib/otp";

const schema = z.object({ phone: z.string().min(5) });

// POST /api/courier/auth/request — queue an OTP request for admin approval
export async function POST(req: NextRequest) {
  return handle(async () => {
    const { phone } = schema.parse(await req.json());

    const [courier] = await db
      .select({ id: couriers.id, name: couriers.name })
      .from(couriers)
      .where(eq(couriers.phone, phone))
      .limit(1);

    // Always respond OK to avoid phone enumeration; only queue if registered.
    if (courier) {
      await createCourierSigninRequest({
        phone,
        courierId: courier.id,
        label: `Courier: ${courier.name}`,
      });
    }
    return ok({ requested: true });
  });
}
