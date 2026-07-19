import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { PageStoreProvider } from "@/app/(operational-dashboard)/stores/pages/context";
import { PageManager } from "./components/page-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Pages" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function PagesPage() {
  await requireAdminPage(0, "/admin/pages");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Pages</h1>
      <PageStoreProvider initialParams={DEFAULT_PARAMS}>
        <PageManager />
      </PageStoreProvider>
    </div>
  );
}
