import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { PaymentMethodManager } from "./components/payment-method-manager";

export const metadata = { title: "Payment methods" };

export default async function PaymentMethodsPage() {
  await requireAdminPage(3, "/admin/payment-methods");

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
