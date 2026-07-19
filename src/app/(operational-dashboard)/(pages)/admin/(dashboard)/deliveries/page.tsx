import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { DeliveryStoreProvider } from "@/app/(operational-dashboard)/stores/deliveries/context";
import { DeliveryManager } from "./components/delivery-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Delivery management" };

// Default sort: closest delivery time (soonest scheduledAt first).
const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "scheduledAt",
  order: "asc",
};

export default async function DeliveriesPage() {
  await requireAdminPage(2, "/admin/deliveries");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Delivery management</h1>
      <DeliveryStoreProvider initialParams={DEFAULT_PARAMS}>
        <DeliveryManager />
      </DeliveryStoreProvider>
    </div>
  );
}
