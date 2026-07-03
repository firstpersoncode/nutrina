import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listPaymentMethods } from "@/app/(operational-dashboard)/api/admin/payment-methods/services/server";
import { PaymentMethodManager } from "./components/payment-method-manager";

export const metadata = { title: "Payment methods" };

export default async function PaymentMethodsPage() {
  await requireAdminPage(3, "/admin/payment-methods");
  const initial = JSON.parse(JSON.stringify(await listPaymentMethods()));

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">Payment methods</h1>
      <p className="mb-4 text-sm text-gray-500">
        Bank accounts shown to customers on the invoice for bank transfer.
      </p>
      <PaymentMethodManager initial={initial} />
    </div>
  );
}
