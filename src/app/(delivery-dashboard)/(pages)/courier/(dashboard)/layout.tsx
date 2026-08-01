"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentCourier } from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/auth/client";
import { useBranding } from "@/app/(delivery-dashboard)/api/courier/site-config/(routes)/client";
import { Sidebar } from "@/app/(delivery-dashboard)/components/sidebar";
import { LocationGate } from "@/app/(delivery-dashboard)/components/location-gate";

export default function CourierDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: courier, isLoading, isError } = useCurrentCourier();
  const { data: branding } = useBranding();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!courier || isError) router.replace("/courier/sign-in");
  }, [courier, isError, isLoading, router]);

  if (isLoading || !courier) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-gray-500">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <LocationGate />
      <Sidebar
        name={courier.name}
        companyName={branding?.companyName}
        logo={branding?.logo}
      />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
