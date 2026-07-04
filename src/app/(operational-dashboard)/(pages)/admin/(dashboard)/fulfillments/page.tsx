import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listFulfillments } from "@/app/(operational-dashboard)/api/admin/fulfillments/services/server";
import { FulfillmentStoreProvider } from "@/app/(operational-dashboard)/stores/fulfillments/context";
import { FulfillmentManager } from "./components/fulfillment-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Fulfillments" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function FulfillmentsPage() {
  await requireAdminPage(2, "/admin/fulfillments");
  const initialData = await listFulfillments(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Fulfillments</h1>
      <FulfillmentStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <FulfillmentManager />
      </FulfillmentStoreProvider>
    </div>
  );
}
