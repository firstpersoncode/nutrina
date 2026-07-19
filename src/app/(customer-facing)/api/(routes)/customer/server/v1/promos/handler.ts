import { listActivePromos } from "@/app/(customer-facing)/api/repositories/promos";

export async function HANDLER_GET(input: {
  page: number;
  pageSize: number;
  label?: string;
}) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 9);
  return listActivePromos({ page, pageSize, label: input.label });
}