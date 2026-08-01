"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { FulfillmentStoreProvider } from "@/app/(operational-dashboard)/stores/fulfillments/context";
import { FulfillmentManager } from "./components/fulfillment-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function FulfillmentsPage() {
  const { admin, isLoading } = useRequireAdminPage(2, "/admin/fulfillments");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Fulfillments</h1>
      <FulfillmentStoreProvider initialParams={DEFAULT_PARAMS}>
        <FulfillmentManager />
      </FulfillmentStoreProvider>
    </div>
  );
}
