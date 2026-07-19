import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import Detail from "./components/detail";

export const metadata = { title: "Refund detail" };

export default async function RefundDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage(3, `/admin/refunds/${id}`);
  return <Detail id={id} />;
}
