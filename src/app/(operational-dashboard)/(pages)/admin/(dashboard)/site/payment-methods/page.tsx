"use client";

import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import { PaymentMethodManager } from "./components/payment-method-manager";

export default function PaymentMethodsPage() {
  const { admin, isLoading } = useRequireAdminPage(3, "/admin/site/payment-methods");

  if (isLoading || !admin) return null;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">Payment methods</h1>
      <p className="mb-4 text-sm text-gray-500">
        Bank accounts shown to customers on the invoice for bank transfer.
      </p>
      <PaymentMethodManager />
    </div>
  );
}
