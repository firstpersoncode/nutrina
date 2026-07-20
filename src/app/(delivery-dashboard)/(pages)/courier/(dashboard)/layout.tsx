import { redirect } from "next/navigation";
import { getCurrentCourier } from "@/app/(delivery-dashboard)/api/services/server.auth";
import { getBranding } from "@/app/(delivery-dashboard)/api/services/server.site-config";
import { Sidebar } from "@/app/(delivery-dashboard)/components/sidebar";
import { LocationGate } from "@/app/(delivery-dashboard)/components/location-gate";

export default async function CourierDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const courier = await getCurrentCourier();
  if (!courier) redirect("/courier/sign-in");
  const branding = await getBranding();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <LocationGate />
      <Sidebar name={courier.name} companyName={branding.companyName} logo={branding.logo} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
