import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listOtpRequests } from "@/app/(operational-dashboard)/api/admin/otp-requests/services/server";
import { OtpRequestStoreProvider } from "@/app/(operational-dashboard)/stores/otp-requests/context";
import { OtpRequestManager } from "./components/otp-request-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "OTP requests" };

const DEFAULT_PARAMS: ListParams = { page: 1, pageSize: 20 };

export default async function OtpRequestsPage() {
  await requireAdminPage(1, "/admin/otp-requests");
  const initialData = await listOtpRequests(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">OTP requests</h1>
      <p className="mb-4 text-sm text-gray-500">
        Approve a request to generate a code, then open WhatsApp prefilled with
        the message and send it manually.
      </p>
      <OtpRequestStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <OtpRequestManager />
      </OtpRequestStoreProvider>
    </div>
  );
}
