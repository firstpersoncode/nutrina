import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listProducts } from "@/app/(operational-dashboard)/api/admin/products/services/server";
import { ProductStoreProvider } from "@/app/(operational-dashboard)/stores/products/context";
import { ProductManager } from "./components/product-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Product management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function ProductsPage() {
  const admin = await requireAdminPage(0, "/admin/products");
  const initialData = await listProducts(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Product management</h1>
      <ProductStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <ProductManager canDelete={admin.accessLevel > 8} />
      </ProductStoreProvider>
    </div>
  );
}
