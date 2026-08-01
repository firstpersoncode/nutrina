"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { RefundRequestStoreProvider } from "@/app/(operational-dashboard)/stores/refund-requests/context";
import { RefundRequestManager } from "./components/refund-request-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = { page: 1, pageSize: 20 };

export default function RefundRequestsPage() {
  const { admin, isLoading } = useRequireAdminPage(3, "/admin/orders/refund-requests");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">Refund requests</h1>
      <p className="mb-4 text-sm text-gray-500">
        Approve a request to generate a refund verification code, then open
        WhatsApp prefilled with the message and send it manually.
      </p>
      <RefundRequestStoreProvider initialParams={DEFAULT_PARAMS}>
        <RefundRequestManager />
      </RefundRequestStoreProvider>
    </div>
  );
}
