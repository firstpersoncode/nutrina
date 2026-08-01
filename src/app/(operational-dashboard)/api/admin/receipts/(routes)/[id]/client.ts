"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { ReceiptDetail } from "@/app/(operational-dashboard)/api/admin/receipts/repositories/receipts";
import { receiptKeys } from "../client";
export type { ReceiptDetail };

const basePath = "/receipts";

export function useReceipt(id: string | null) {
  return useQuery({
    queryKey: receiptKeys.detail(id ?? ""),
    enabled: !!id,
    queryFn: async (): Promise<ReceiptDetail> => {
      const { data } = await apiClient.get<ReceiptDetail>(
        `${basePath}/${id}`,
      );
      return data;
    },
  });
}
