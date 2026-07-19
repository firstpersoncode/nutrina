import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { OrderStoreProvider } from "@/app/(operational-dashboard)/stores/orders/context";
import { OrderManager } from "./components/order-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Order management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function OrdersPage() {
  await requireAdminPage(2, "/admin/orders");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Order management</h1>
      <OrderStoreProvider initialParams={DEFAULT_PARAMS}>
        <OrderManager />
      </OrderStoreProvider>
    </div>
  );
}
