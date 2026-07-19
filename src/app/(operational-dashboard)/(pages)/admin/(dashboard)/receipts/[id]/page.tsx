import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import ReceiptDetail from "./components/detail";

export const metadata = { title: "Receipt detail" };

export default async function ReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage(3, `/admin/receipts/${id}`);

  return <ReceiptDetail id={id} />;
}
