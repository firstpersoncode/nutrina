"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { DeliveryStoreProvider } from "@/app/(operational-dashboard)/stores/deliveries/context";
import { DeliveryManager } from "./components/delivery-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "scheduledAt",
  order: "asc",
};

export default function DeliveriesPage() {
  const { admin, isLoading } = useRequireAdminPage(2, "/admin/orders/deliveries");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Delivery management</h1>
      <DeliveryStoreProvider initialParams={DEFAULT_PARAMS}>
        <DeliveryManager />
      </DeliveryStoreProvider>
    </div>
  );
}
