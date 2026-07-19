import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import { PaymentStoreProvider } from "@/app/(operational-dashboard)/stores/payments/context";
import { PaymentManager } from "./components/payment-manager";
import type { ListParams } from "@/app/(operational-dashboard)/stores/list-store";

export const metadata = { title: "Payment management" };

const DEFAULT_PARAMS: ListParams = {
  page: 1,
  pageSize: 20,
  sort: "createdAt",
  order: "desc",
};

export default async function PaymentsPage() {
  await requireAdminPage(3, "/admin/payments");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Payment management</h1>
      <PaymentStoreProvider initialParams={DEFAULT_PARAMS}>
        <PaymentManager />
      </PaymentStoreProvider>
    </div>
  );
}
