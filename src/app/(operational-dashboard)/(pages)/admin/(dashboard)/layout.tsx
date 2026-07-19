import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/app/(operational-dashboard)/api/services/server.auth";
import { getSiteConfig } from "@/app/(operational-dashboard)/api/services/server.site-config";
import { Sidebar } from "@/app/(operational-dashboard)/components/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Middleware already gates auth; this is defense-in-depth + provides the
  // admin identity to the sidebar.
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/sign-in");
  const config = await getSiteConfig();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        accessLevel={admin.accessLevel}
        name={admin.name}
        companyName={config.companyName}
        logo={config.logo}
      />
      <main className="flex-1 overflow-x-auto p-6">{children}</main>
    </div>
  );
}
