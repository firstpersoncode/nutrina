"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { PromoStoreProvider } from "@/app/(operational-dashboard)/stores/promos/context";
import { PromoManager } from "./components/promo-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function PromosPage() {
  const { admin, isLoading } = useRequireAdminPage(0, "/admin/collection/promos");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Promo management</h1>
      <PromoStoreProvider initialParams={DEFAULT_PARAMS}>
        <PromoManager canDelete={admin.accessLevel > 8} />
      </PromoStoreProvider>
    </div>
  );
}
