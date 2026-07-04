import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listReceipts } from "@/app/(operational-dashboard)/api/admin/receipts/services/server";
import { ReceiptStoreProvider } from "@/app/(operational-dashboard)/stores/receipts/context";
import { ReceiptManager } from "./components/receipt-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Receipts" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function ReceiptsPage() {
  await requireAdminPage(3, "/admin/receipts");
  const initialData = await listReceipts(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Receipts</h1>
      <ReceiptStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <ReceiptManager />
      </ReceiptStoreProvider>
    </div>
  );
}
