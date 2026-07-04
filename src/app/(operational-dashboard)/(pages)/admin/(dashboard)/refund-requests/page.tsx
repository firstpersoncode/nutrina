import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listRefundRequests } from "@/app/(operational-dashboard)/api/admin/refund-requests/services/server";
import { RefundRequestStoreProvider } from "@/app/(operational-dashboard)/stores/refund-requests/context";
import { RefundRequestManager } from "./components/refund-request-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Refund requests" };

const DEFAULT_PARAMS: ListParams = { page: 1, pageSize: 20 };

export default async function RefundRequestsPage() {
  await requireAdminPage(3, "/admin/refund-requests");
  const initialData = await listRefundRequests(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">Refund requests</h1>
      <p className="mb-4 text-sm text-gray-500">
        Approve a request to generate a refund verification code, then open
        WhatsApp prefilled with the message and send it manually.
      </p>
      <RefundRequestStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <RefundRequestManager />
      </RefundRequestStoreProvider>
    </div>
  );
}
