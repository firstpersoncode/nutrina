import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { CustomerStoreProvider } from "@/app/(operational-dashboard)/stores/customers/context";
import { CustomerManager } from "./components/customer-manager";
import type { CustomerListParams } from "@/app/(operational-dashboard)/api/services/client.customers";

export const metadata = { title: "Customer management" };

const DEFAULT_PARAMS: CustomerListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function CustomersPage() {
  const admin = await requireAdminPage(1, "/admin/customers");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Customer management</h1>
      <CustomerStoreProvider initialParams={DEFAULT_PARAMS}>
        <CustomerManager canDelete={admin.accessLevel > 8} />
      </CustomerStoreProvider>
    </div>
  );
}
