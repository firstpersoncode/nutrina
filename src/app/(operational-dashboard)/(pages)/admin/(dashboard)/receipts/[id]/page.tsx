"use client";

import { useParams } from "next/navigation";
import { useRequireAdminPage } from "@/app/(operational-dashboard)/api/services/client.auth";
import ReceiptDetail from "./components/detail";

export default function ReceiptDetailPage() {
  const params = useParams<{ id: string }>();
  const { admin, isLoading } = useRequireAdminPage(3, `/admin/receipts/${params.id}`);

  if (isLoading || !admin) return null;

  return <ReceiptDetail id={params.id} />;
}
