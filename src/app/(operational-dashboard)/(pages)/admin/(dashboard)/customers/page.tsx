import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listCustomers } from "@/app/(operational-dashboard)/api/admin/customers/services/server";
import { CustomerStoreProvider } from "@/app/(operational-dashboard)/stores/customers/context";
import { CustomerManager } from "./components/customer-manager";
import type { CustomerListParams } from "@/app/(operational-dashboard)/api/admin/customers/services/client";

export const metadata = { title: "Customer management" };

const DEFAULT_PARAMS: CustomerListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function CustomersPage() {
  // Customer management requires access level >= 1.
  const admin = await requireAdminPage(1, "/admin/customers");

  // Data flow: API route → server.ts service → Server Component → Store.
  const initialData = await listCustomers(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Customer management</h1>
      <CustomerStoreProvider
        initialParams={DEFAULT_PARAMS}
        initialData={initialData}
      >
        <CustomerManager canDelete={admin.accessLevel > 8} />
      </CustomerStoreProvider>
    </div>
  );
}
