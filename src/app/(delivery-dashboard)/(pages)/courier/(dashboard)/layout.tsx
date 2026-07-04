import { redirect } from "next/navigation";
import { getCurrentCourier } from "@/app/(delivery-dashboard)/api/courier/auth/services/server";
import { Sidebar } from "@/app/(delivery-dashboard)/components/sidebar";
import { LocationGate } from "@/app/(delivery-dashboard)/components/location-gate";

export default async function CourierDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const courier = await getCurrentCourier();
  if (!courier) redirect("/courier/sign-in");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <LocationGate />
      <Sidebar name={courier.name} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
