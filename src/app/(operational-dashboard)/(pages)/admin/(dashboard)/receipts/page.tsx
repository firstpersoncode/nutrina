import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { ReceiptStoreProvider } from "@/app/(operational-dashboard)/stores/receipts/context";
import { ReceiptManager } from "./components/receipt-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Receipts" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function ReceiptsPage() {
  await requireAdminPage(3, "/admin/receipts");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Receipts</h1>
      <ReceiptStoreProvider initialParams={DEFAULT_PARAMS}>
        <ReceiptManager />
      </ReceiptStoreProvider>
    </div>
  );
}
