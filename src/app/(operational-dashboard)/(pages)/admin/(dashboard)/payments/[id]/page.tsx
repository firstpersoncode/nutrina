import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import Detail from "./components/detail";

export const metadata = { title: "Payment detail" };

export default async function PaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage(3, `/admin/payments/${id}`);
  return <Detail id={id} />;
}
