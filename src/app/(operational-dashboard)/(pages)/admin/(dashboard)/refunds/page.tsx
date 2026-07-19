import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { RefundStoreProvider } from "@/app/(operational-dashboard)/stores/refunds/context";
import { RefundManager } from "./components/refund-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Refund management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function RefundsPage() {
  await requireAdminPage(3, "/admin/refunds");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Refund management</h1>
      <RefundStoreProvider initialParams={DEFAULT_PARAMS}>
        <RefundManager />
      </RefundStoreProvider>
    </div>
  );
}
