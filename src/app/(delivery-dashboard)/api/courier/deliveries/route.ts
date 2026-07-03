import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { getDeliveryScreen } from "./services/server";

// GET /api/courier/deliveries — active + incoming (top 5)
export async function GET() {
  return handle(async () => {
    const courier = await requireCourier();
    return ok(await getDeliveryScreen(courier.sub));
  });
}
