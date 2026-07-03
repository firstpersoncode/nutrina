import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listCouriers } from "@/app/(operational-dashboard)/api/admin/couriers/services/server";
import { CourierStoreProvider } from "@/app/(operational-dashboard)/stores/couriers/context";
import { CourierManager } from "./components/courier-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Courier management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function CouriersPage() {
  const admin = await requireAdminPage(1, "/admin/couriers");
  const initialData = await listCouriers(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Courier management</h1>
      <CourierStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <CourierManager canDelete={admin.accessLevel > 8} />
      </CourierStoreProvider>
    </div>
  );
}
