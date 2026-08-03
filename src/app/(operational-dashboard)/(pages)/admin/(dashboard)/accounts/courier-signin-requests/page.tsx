"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { CourierSigninRequestStoreProvider } from "@/app/(operational-dashboard)/stores/courier-signin-requests/context";
import { CourierSigninRequestManager } from "./components/courier-signin-request-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = { page: 1, pageSize: 20 };

export default function CourierSigninRequestsPage() {
  const { admin, isLoading } = useRequireAdminPage(
    1,
    "/admin/accounts/courier-signin-requests",
  );

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">Courier sign-in requests</h1>
      <p className="mb-4 text-sm text-gray-500">
        Approve a request to generate a sign-in code, then open WhatsApp
        prefilled with the message and send it manually.
      </p>
      <CourierSigninRequestStoreProvider initialParams={DEFAULT_PARAMS}>
        <CourierSigninRequestManager />
      </CourierSigninRequestStoreProvider>
    </div>
  );
}
