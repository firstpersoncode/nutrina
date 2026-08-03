import { NextRequest } from "next/server";
import { z } from "zod";
import { handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { findCourierByPhone } from "@/app/(delivery-dashboard)/api/courier/couriers/repositories/couriers";
import { createCourierSigninRequest } from "@/app/(delivery-dashboard)/api/courier/couriers/repositories/otps";

const schema = z.object({ phone: z.string().min(5) });

// POST /api/courier/couriers/auth/request — request OTP
export async function POST(req: NextRequest) {
  return handle(async () => {
    const { phone } = schema.parse(await req.json());
    const courier = await findCourierByPhone(phone);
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
