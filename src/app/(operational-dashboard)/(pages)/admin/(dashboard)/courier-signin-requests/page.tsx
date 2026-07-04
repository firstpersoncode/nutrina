import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listCourierSigninRequests } from "@/app/(operational-dashboard)/api/admin/courier-signin-requests/services/server";
import { CourierSigninRequestStoreProvider } from "@/app/(operational-dashboard)/stores/courier-signin-requests/context";
import { CourierSigninRequestManager } from "./components/courier-signin-request-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Courier sign-in requests" };

const DEFAULT_PARAMS: ListParams = { page: 1, pageSize: 20 };

export default async function CourierSigninRequestsPage() {
  await requireAdminPage(1, "/admin/courier-signin-requests");
  const initialData = await listCourierSigninRequests(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">Courier sign-in requests</h1>
      <p className="mb-4 text-sm text-gray-500">
        Approve a request to generate a sign-in code, then open WhatsApp prefilled
        with the message and send it manually.
      </p>
      <CourierSigninRequestStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <CourierSigninRequestManager />
      </CourierSigninRequestStoreProvider>
    </div>
  );
}
