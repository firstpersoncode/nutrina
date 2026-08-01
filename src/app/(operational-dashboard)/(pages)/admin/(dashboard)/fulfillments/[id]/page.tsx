"use client";

import { useParams } from "next/navigation";
import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import FulfillmentDetail from "./components/detail";

export default function FulfillmentDetailPage() {
  const params = useParams<{ id: string }>();
  const { admin, isLoading } = useRequireAdminPage(
    2,
    `/admin/fulfillments/${params.id}`,
  );

  if (isLoading || !admin) return null;

  return <FulfillmentDetail id={params.id} />;
}
