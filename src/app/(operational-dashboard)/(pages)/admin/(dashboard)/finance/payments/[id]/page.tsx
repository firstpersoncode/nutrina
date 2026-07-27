"use client";

import { useParams } from "next/navigation";
import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/services/client.auth";
import Detail from "./components/detail";

export default function PaymentDetailPage() {
  const params = useParams<{ id: string }>();
  const { admin, isLoading } = useRequireAdminPage(3, `/admin/finance/payments/${params.id}`);

  if (isLoading || !admin) return null;

  return <Detail id={params.id} />;
}
