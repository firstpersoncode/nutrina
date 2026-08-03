"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { FeatureStoreProvider } from "@/app/(operational-dashboard)/stores/features/context";
import { FeatureManager } from "./components/feature-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function FeaturesPage() {
  const { admin, isLoading } = useRequireAdminPage(0, "/admin/collection/features");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Features</h1>
      <FeatureStoreProvider initialParams={DEFAULT_PARAMS}>
        <FeatureManager />
      </FeatureStoreProvider>
    </div>
  );
}
