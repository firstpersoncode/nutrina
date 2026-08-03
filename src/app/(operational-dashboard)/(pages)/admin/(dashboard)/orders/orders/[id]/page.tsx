"use client";

import { useParams } from "next/navigation";
import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import Detail from "./detail";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { admin, isLoading } = useRequireAdminPage(2, `/admin/orders/orders/${params.id}`);

  if (isLoading || !admin) return null;

  return <Detail id={params.id} />;
}
