import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listDeliveries } from "@/app/(operational-dashboard)/api/admin/deliveries/services/server";
import { DeliveryStoreProvider } from "@/app/(operational-dashboard)/stores/deliveries/context";
import { DeliveryManager } from "./components/delivery-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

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
  const initialData = await listDeliveries(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Delivery management</h1>
      <DeliveryStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <DeliveryManager />
      </DeliveryStoreProvider>
    </div>
  );
}
