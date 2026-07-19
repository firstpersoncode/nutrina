"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { ReceiptListRow, ReceiptDetail } from "@/app/(operational-dashboard)/api/repositories/receipts";
export type { ReceiptListRow, ReceiptDetail };

const basePath = "/v1/receipts";

export const receiptKeys = {
  all: ["admin", "receipts"] as const,
  list: (p: ListParams) => ["admin", "receipts", "list", p] as const,
  detail: (id: string) => ["admin", "receipts", "detail", id] as const,
};

export function useReceipts(params: ListParams) {
  return useQuery({
    queryKey: receiptKeys.list(params),
    queryFn: async (): Promise<Paginated<ReceiptListRow>> => {
      const { data } = await apiClient.get<Paginated<ReceiptListRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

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
