import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import Detail from "./detail";

export const metadata = { title: "Order detail" };

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage(2, `/admin/orders/${id}`);
  return <Detail id={id} />;
}
