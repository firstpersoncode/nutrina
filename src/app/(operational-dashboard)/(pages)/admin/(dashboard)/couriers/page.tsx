import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { CourierStoreProvider } from "@/app/(operational-dashboard)/stores/couriers/context";
import { CourierManager } from "./components/courier-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Courier management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function CouriersPage() {
  const admin = await requireAdminPage(1, "/admin/couriers");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Courier management</h1>
      <CourierStoreProvider initialParams={DEFAULT_PARAMS}>
        <CourierManager canDelete={admin.accessLevel > 8} />
      </CourierStoreProvider>
    </div>
  );
}
