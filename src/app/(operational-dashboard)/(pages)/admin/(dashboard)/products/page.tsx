import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { ProductStoreProvider } from "@/app/(operational-dashboard)/stores/products/context";
import { ProductManager } from "./components/product-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Product management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function ProductsPage() {
  const admin = await requireAdminPage(0, "/admin/products");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Product management</h1>
      <ProductStoreProvider initialParams={DEFAULT_PARAMS}>
        <ProductManager canDelete={admin.accessLevel > 8} />
      </ProductStoreProvider>
    </div>
  );
}
