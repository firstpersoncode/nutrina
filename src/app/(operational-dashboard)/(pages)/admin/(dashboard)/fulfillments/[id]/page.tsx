import { requireAdminPage } from "@/app/(operational-dashboard)/api/services/server.auth";
import FulfillmentDetail from "./components/detail";

export const metadata = { title: "Fulfillment detail" };

export default async function FulfillmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminPage(2, `/admin/fulfillments/${id}`);

  return <FulfillmentDetail id={id} />;
}
