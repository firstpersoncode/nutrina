import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listPromos } from "@/app/(operational-dashboard)/api/admin/promos/services/server";
import { PromoStoreProvider } from "@/app/(operational-dashboard)/stores/promos/context";
import { PromoManager } from "./components/promo-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Promo management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function PromosPage() {
  const admin = await requireAdminPage(0, "/admin/promos");
  const initialData = await listPromos(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Promo management</h1>
      <PromoStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <PromoManager canDelete={admin.accessLevel > 8} />
      </PromoStoreProvider>
    </div>
  );
}
