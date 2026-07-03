import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { getSiteConfig } from "@/app/(operational-dashboard)/lib/site-config";
import { listBlogs } from "@/app/(operational-dashboard)/api/admin/blogs/services/server";
import { BlogStoreProvider } from "@/app/(operational-dashboard)/stores/blogs/context";
import { ContentConfigEditor } from "./components/content-config-editor";
import { BlogManager } from "./components/blog-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Content management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function ContentPage() {
  await requireAdminPage(0, "/admin/content");
  const [config, initialBlogs] = await Promise.all([
    getSiteConfig(),
    listBlogs(DEFAULT_PARAMS),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-4 text-2xl font-semibold">Content management</h1>
        <ContentConfigEditor initial={config} />
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold">Blogs</h2>
        <BlogStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialBlogs}>
          <BlogManager />
        </BlogStoreProvider>
      </div>
    </div>
  );
}
