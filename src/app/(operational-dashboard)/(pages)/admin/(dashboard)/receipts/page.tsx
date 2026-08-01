"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { ReceiptStoreProvider } from "@/app/(operational-dashboard)/stores/receipts/context";
import { ReceiptManager } from "./components/receipt-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function ReceiptsPage() {
  const { admin, isLoading } = useRequireAdminPage(3, "/admin/receipts");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Receipts</h1>
      <ReceiptStoreProvider initialParams={DEFAULT_PARAMS}>
        <ReceiptManager />
      </ReceiptStoreProvider>
    </div>
  );
}
