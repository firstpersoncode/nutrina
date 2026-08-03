import { NextRequest } from "next/server";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { deliverDelivery } from "@/app/(delivery-dashboard)/api/courier/deliveries/repositories/deliveries";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/courier/deliveries/:id/deliver
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const courier = await requireCourier();
    const { id } = await params;

    const delivered = await deliverDelivery(id, courier.sub);
    if (!delivered) return errorResponse("Delivery not in a deliverable state", 409);
    return ok({ delivered: true });
  });
}
