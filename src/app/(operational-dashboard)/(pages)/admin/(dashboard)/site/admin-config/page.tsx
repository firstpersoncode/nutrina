"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/services/client.auth";
import AdminConfigDetail from "./components/detail";

export default function AdminConfigPage() {
  const { admin, isLoading } = useRequireAdminPage(3, "/admin/site/admin-config");

  if (isLoading || !admin) return null;

  return <AdminConfigDetail />;
}
