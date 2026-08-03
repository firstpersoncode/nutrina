"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { PageStoreProvider } from "@/app/(operational-dashboard)/stores/pages/context";
import { PageManager } from "./components/page-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function PagesPage() {
  const { admin, isLoading } = useRequireAdminPage(0, "/admin/collection/pages");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Pages</h1>
      <PageStoreProvider initialParams={DEFAULT_PARAMS}>
        <PageManager />
      </PageStoreProvider>
    </div>
  );
}
