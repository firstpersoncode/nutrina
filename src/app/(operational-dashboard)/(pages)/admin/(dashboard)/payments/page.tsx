import { requireAdminPage } from "@/app/(operational-dashboard)/api/admin/auth/services/server";
import { listPayments } from "@/app/(operational-dashboard)/api/admin/payments/services/server";
import { PaymentStoreProvider } from "@/app/(operational-dashboard)/stores/payments/context";
import { PaymentManager } from "./components/payment-manager";
import type { ListParams } from "@/app/(operational-dashboard)/lib/list-store";

export const metadata = { title: "Payment management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function PaymentsPage() {
  await requireAdminPage(3, "/admin/payments");
  const initialData = await listPayments(DEFAULT_PARAMS);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Payment management</h1>
      <PaymentStoreProvider initialParams={DEFAULT_PARAMS} initialData={initialData}>
        <PaymentManager />
      </PaymentStoreProvider>
    </div>
  );
}
