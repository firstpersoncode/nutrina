"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentAdmin } from "@/app/(operational-dashboard)/api/services/client.auth";
import { useSiteConfig } from "@/app/(operational-dashboard)/api/services/client.content";
import { Sidebar } from "@/app/(operational-dashboard)/components/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: admin, isLoading, isError } = useCurrentAdmin();
  const { data: config } = useSiteConfig();
  const router = useRouter();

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

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        accessLevel={admin.accessLevel}
        name={admin.name}
        companyName={config?.companyName}
        logo={config?.logo}
      />
      <main className="flex-1 overflow-x-auto p-6">{children}</main>
    </div>
  );
}
