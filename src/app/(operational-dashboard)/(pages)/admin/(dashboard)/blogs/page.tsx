import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listBlogs } from "@/app/(operational-dashboard)/api/admin/blogs/services/server";
import { BlogStoreProvider } from "@/app/(operational-dashboard)/stores/blogs/context";
import { BlogManager } from "./components/blog-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Blogs" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function BlogsPage() {
  await requireAdminPage(0, "/admin/blogs");
  const initialBlogs = await listBlogs(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Blogs</h1>
      <BlogStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialBlogs}>
        <BlogManager />
      </BlogStoreProvider>
    </div>
  );
}
