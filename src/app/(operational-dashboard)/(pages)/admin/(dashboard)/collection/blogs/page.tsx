"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { BlogStoreProvider } from "@/app/(operational-dashboard)/stores/blogs/context";
import { BlogManager } from "./components/blog-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function BlogsPage() {
  const { admin, isLoading } = useRequireAdminPage(0, "/admin/collection/blogs");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Blogs</h1>
      <BlogStoreProvider initialParams={DEFAULT_PARAMS}>
        <BlogManager />
      </BlogStoreProvider>
    </div>
  );
}
