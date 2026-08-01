"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { OrderStoreProvider } from "@/app/(operational-dashboard)/stores/orders/context";
import { OrderManager } from "./components/order-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function OrdersPage() {
  const { admin, isLoading } = useRequireAdminPage(2, "/admin/orders/orders");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Order management</h1>
      <OrderStoreProvider initialParams={DEFAULT_PARAMS}>
        <OrderManager />
      </OrderStoreProvider>
    </div>
  );
}
