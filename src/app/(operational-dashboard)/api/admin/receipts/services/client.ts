"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/api/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/lib/list-store";
import type { ReceiptListRow } from "./server";

export const receiptKeys = {
  all: ["admin", "receipts"] as const,
  list: (p: ListParams) => ["admin", "receipts", "list", p] as const,
};

export function useReceipts(params: ListParams) {
  return useQuery({
    queryKey: receiptKeys.list(params),
    queryFn: async (): Promise<Paginated<ReceiptListRow>> => {
      const { data } = await apiClient.get<Paginated<ReceiptListRow>>(
        `/api/admin/receipts?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
