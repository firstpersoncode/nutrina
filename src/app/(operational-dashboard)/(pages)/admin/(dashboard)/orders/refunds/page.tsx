"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { RefundStoreProvider } from "@/app/(operational-dashboard)/stores/refunds/context";
import { RefundManager } from "./components/refund-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function RefundsPage() {
  const { admin, isLoading } = useRequireAdminPage(3, "/admin/orders/refunds");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Refund management</h1>
      <RefundStoreProvider initialParams={DEFAULT_PARAMS}>
        <RefundManager />
      </RefundStoreProvider>
    </div>
  );
}
