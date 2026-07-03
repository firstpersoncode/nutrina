import { redirect } from "next/navigation";
import { getCurrentCourier } from "@/app/(delivery-dashboard)/api/courier/auth/services/server";
import { Sidebar } from "@/app/(delivery-dashboard)/components/sidebar";

export default async function CourierDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const courier = await getCurrentCourier();
  if (!courier) redirect("/courier/sign-in");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar name={courier.name} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
