"use client";

import { useParams } from "next/navigation";
import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/admin/admins/(routes)/client";
import Detail from "./components/detail";

export default function RefundDetailPage() {
  const params = useParams<{ id: string }>();
  const { admin, isLoading } = useRequireAdminPage(3, `/admin/orders/refunds/${params.id}`);

  if (isLoading || !admin) return null;

  return <Detail id={params.id} />;
}
