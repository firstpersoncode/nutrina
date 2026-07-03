import { getCurrentAdmin } from "@/app/(operational-dashboard)/api/admin/auth/services/server";

export const metadata = { title: "Dashboard" };

export default async function DashboardHome() {
  const admin = await getCurrentAdmin();
  return (
    <div>
      <h1 className="text-2xl font-semibold">Welcome{admin?.name ? `, ${admin.name}` : ""}</h1>
      <p className="mt-2 text-gray-600">
        Use the sidebar to manage customers, couriers, products, promos, orders,
        deliveries, payments, refunds, and content.
      </p>
    </div>
  );
}
