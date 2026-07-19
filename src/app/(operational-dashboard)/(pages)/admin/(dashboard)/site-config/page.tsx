import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import SiteConfigDetail from "./components/detail";

export const metadata = { title: "Site config" };

export default async function SiteConfigPage() {
  await requireAdminPage(0, "/admin/site-config");

  return <SiteConfigDetail />;
}
