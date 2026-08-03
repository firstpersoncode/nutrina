"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import SiteConfigDetail from "./components/detail";

export default function SiteConfigPage() {
  const { admin, isLoading } = useRequireAdminPage(0, "/admin/site/site-config");

  if (isLoading || !admin) return null;

  return <SiteConfigDetail />;
}
