import { requireCourier } from "@/app/(delivery-dashboard)/lib/auth";
import { handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { getDeliveryScreen } from "@/app/(delivery-dashboard)/api/repositories/deliveries";

export async function GET() {
  return handle(async () => {
    const courier = await requireCourier();
    return ok(await getDeliveryScreen(courier.sub));
  });
}
