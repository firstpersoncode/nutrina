"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { PaymentStoreProvider } from "@/app/(operational-dashboard)/stores/payments/context";
import { PaymentManager } from "./components/payment-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default function PaymentsPage() {
  const { admin, isLoading } = useRequireAdminPage(3, "/admin/orders/invoices");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Payment management</h1>
      <PaymentStoreProvider initialParams={DEFAULT_PARAMS}>
        <PaymentManager />
      </PaymentStoreProvider>
    </div>
  );
}
