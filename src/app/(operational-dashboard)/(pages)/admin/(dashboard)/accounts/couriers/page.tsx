"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { CourierStoreProvider } from "@/app/(operational-dashboard)/stores/couriers/context";
import { CourierManager } from "./components/courier-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function CouriersPage() {
  const { admin, isLoading } = useRequireAdminPage(1, "/admin/accounts/couriers");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Courier management</h1>
      <CourierStoreProvider initialParams={DEFAULT_PARAMS}>
        <CourierManager canDelete={admin.accessLevel > 8} />
      </CourierStoreProvider>
    </div>
  );
}
