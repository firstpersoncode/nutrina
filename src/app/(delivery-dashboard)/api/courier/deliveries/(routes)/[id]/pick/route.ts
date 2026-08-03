import { NextRequest } from "next/server";
import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { getActiveDelivery, pickDelivery } from "@/app/(delivery-dashboard)/api/courier/deliveries/repositories/deliveries";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/courier/deliveries/:id/pick
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const courier = await requireCourier();
    const { id } = await params;

    const active = await getActiveDelivery(courier.sub);
    if (active) return errorResponse("Finish your current delivery first", 409);

    const picked = await pickDelivery(id, courier.sub);
    if (!picked) return errorResponse("Delivery not available to pick", 409);
    return ok({ picked: true });
  });
}
