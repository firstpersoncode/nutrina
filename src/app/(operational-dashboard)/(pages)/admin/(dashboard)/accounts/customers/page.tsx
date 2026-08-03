"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { CustomerStoreProvider } from "@/app/(operational-dashboard)/stores/customers/context";
import { CustomerManager } from "./components/customer-manager";
import type { CustomerListParams } from "@/app/(operational-dashboard)/api/admin/customers/(routes)/client";

const DEFAULT_PARAMS: CustomerListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function CustomersPage() {
  const { admin, isLoading } = useRequireAdminPage(1, "/admin/accounts/customers");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Customer management</h1>
      <CustomerStoreProvider initialParams={DEFAULT_PARAMS}>
        <CustomerManager canDelete={admin.accessLevel > 8} />
      </CustomerStoreProvider>
    </div>
  );
}
