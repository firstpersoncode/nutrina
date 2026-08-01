"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useCurrentAdmin } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { useSiteConfig } from "@/app/(operational-dashboard)/api/admin/site-config/(routes)/client";
import { Sidebar, resolveScreen } from "@/app/(operational-dashboard)/components/sidebar";
import { TopNavbar } from "@/app/(operational-dashboard)/components/top-navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: admin, isLoading, isError } = useCurrentAdmin();
  const { data: config } = useSiteConfig();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!admin || isError) router.replace("/admin/sign-in");
  }, [admin, isError, isLoading, router]);

  if (isLoading || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-gray-500">
        Loading…
      </div>
    );
  }

  const screen = resolveScreen(pathname);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <TopNavbar />
      <div className="flex flex-1 overflow-hidden">
        {screen && (
          <Sidebar
            screen={screen}
            accessLevel={admin.accessLevel}
            name={admin.name}
            companyName={config?.companyName}
            logo={config?.logo}
          />
        )}
        <main className="flex-1 overflow-x-auto p-6">{children}</main>
      </div>
    </div>
  );
}
