import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listOrders } from "@/app/(operational-dashboard)/api/admin/orders/services/server";
import { OrderStoreProvider } from "@/app/(operational-dashboard)/stores/orders/context";
import { OrderManager } from "./components/order-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Order management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function OrdersPage() {
  await requireAdminPage(2, "/admin/orders");
  const initialData = await listOrders(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Order management</h1>
      <OrderStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <OrderManager />
      </OrderStoreProvider>
    </div>
  );
}
