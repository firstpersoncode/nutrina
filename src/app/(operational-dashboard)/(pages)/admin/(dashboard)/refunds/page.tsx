import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listRefunds } from "@/app/(operational-dashboard)/api/admin/refunds/services/server";
import { RefundStoreProvider } from "@/app/(operational-dashboard)/stores/refunds/context";
import { RefundManager } from "./components/refund-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Refund management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function RefundsPage() {
  await requireAdminPage(3, "/admin/refunds");
  const initialData = await listRefunds(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Refund management</h1>
      <RefundStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <RefundManager />
      </RefundStoreProvider>
    </div>
  );
}
