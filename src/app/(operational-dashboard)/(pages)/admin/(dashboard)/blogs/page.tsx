import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { BlogStoreProvider } from "@/app/(operational-dashboard)/stores/blogs/context";
import { BlogManager } from "./components/blog-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Blogs" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function BlogsPage() {
  await requireAdminPage(0, "/admin/blogs");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Blogs</h1>
      <BlogStoreProvider initialParams={DEFAULT_PARAMS}>
        <BlogManager />
      </BlogStoreProvider>
    </div>
  );
}
