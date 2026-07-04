import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { getSiteConfig } from "@/app/(operational-dashboard)/lib/site-config";
import { ContentConfigEditor } from "./components/content-config-editor";

export const metadata = { title: "Site config" };

export default async function SiteConfigPage() {
  await requireAdminPage(0, "/admin/site-config");
  const config = await getSiteConfig();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Site config</h1>
      <p className="mb-4 text-sm text-gray-500">
        Menu dropdowns, homepage sections, hero banners, featured content, and
        product filters.
      </p>
      <ContentConfigEditor initial={config} />
    </div>
  );
}
