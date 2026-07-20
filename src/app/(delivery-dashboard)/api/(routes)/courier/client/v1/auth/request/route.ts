import { NextRequest } from "next/server";
import { z } from "zod";
import { handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { findCourierByPhone } from "@/app/(delivery-dashboard)/api/repositories/auth";
import { createCourierSigninRequest } from "@/app/(delivery-dashboard)/api/repositories/otps";

const schema = z.object({ phone: z.string().min(5) });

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
