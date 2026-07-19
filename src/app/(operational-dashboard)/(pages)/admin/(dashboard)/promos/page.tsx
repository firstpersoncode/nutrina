import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { PromoStoreProvider } from "@/app/(operational-dashboard)/stores/promos/context";
import { PromoManager } from "./components/promo-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Promo management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function PromosPage() {
  const admin = await requireAdminPage(0, "/admin/promos");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Promo management</h1>
      <PromoStoreProvider initialParams={DEFAULT_PARAMS}>
        <PromoManager canDelete={admin.accessLevel > 8} />
      </PromoStoreProvider>
    </div>
  );
}
