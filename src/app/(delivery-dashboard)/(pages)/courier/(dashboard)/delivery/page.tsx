import { requireCourierPage } from "@/app/(delivery-dashboard)/api/courier/auth/services/server";
import { getDeliveryScreen } from "@/app/(delivery-dashboard)/api/courier/deliveries/services/server";
import { DeliveryBoard } from "./components/delivery-board";

export const metadata = { title: "Delivery" };

export default async function DeliveryPage() {
  const courier = await requireCourierPage("/courier/delivery");
  const initial = await getDeliveryScreen(courier.id);

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-semibold">Delivery</h1>
      <DeliveryBoard initial={initial} />
    </div>
  );
}
