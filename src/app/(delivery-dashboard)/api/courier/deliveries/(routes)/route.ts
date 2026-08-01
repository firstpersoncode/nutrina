import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { getDeliveryScreen } from "@/app/(delivery-dashboard)/api/courier/deliveries/repositories/deliveries";

// GET /api/courier/deliveries — active + incoming deliveries for the current courier
export async function GET() {
  return handle(async () => {
    const courier = await requireCourier();
    return ok(await getDeliveryScreen(courier.sub));
  });
}
