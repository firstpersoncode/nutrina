import { requireCourierPage } from "@/app/(delivery-dashboard)/api/services/server.auth";
import { DeliveryBoard } from "./components/delivery-board";

export const metadata = { title: "Delivery" };

export default async function DeliveryPage() {
  await requireCourierPage("/courier/delivery");

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-semibold">Delivery</h1>
      <DeliveryBoard />
    </div>
  );
}
