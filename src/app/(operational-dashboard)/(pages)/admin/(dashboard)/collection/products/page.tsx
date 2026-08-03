"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { ProductStoreProvider } from "@/app/(operational-dashboard)/stores/products/context";
import { ProductManager } from "./components/product-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function ProductsPage() {
  const { admin, isLoading } = useRequireAdminPage(0, "/admin/collection/products");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Product management</h1>
      <ProductStoreProvider initialParams={DEFAULT_PARAMS}>
        <ProductManager canDelete={admin.accessLevel > 8} />
      </ProductStoreProvider>
    </div>
  );
}
