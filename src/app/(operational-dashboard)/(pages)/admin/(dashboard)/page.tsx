"use client";

import { useCurrentAdmin } from "@/app/(operational-dashboard)/api/services/client.auth";

export default function DashboardHome() {
  const { data: admin, isLoading } = useCurrentAdmin();

  if (isLoading || !admin) {
    return (
      <div className="text-sm text-gray-500">Loading…</div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Welcome{admin.name ? `, ${admin.name}` : ""}</h1>
      <p className="mt-2 text-gray-600">
        Use the sidebar to manage customers, couriers, products, promos, orders,
        deliveries, payments, refunds, and content.
      </p>
    </div>
  );
}
