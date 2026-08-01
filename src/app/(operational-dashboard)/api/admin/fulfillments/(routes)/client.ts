"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { FulfillmentListRow } from "@/app/(operational-dashboard)/api/admin/fulfillments/repositories/fulfillments";
export type { FulfillmentListRow };

const basePath = "/fulfillments";

export const fulfillmentKeys = {
  all: ["admin", "fulfillments"] as const,
  list: (p: ListParams) => ["admin", "fulfillments", "list", p] as const,
  detail: (id: string) => ["admin", "fulfillments", "detail", id] as const,
};

export function useFulfillments(params: ListParams) {
  return useQuery({
    queryKey: fulfillmentKeys.list(params),
    queryFn: async (): Promise<Paginated<FulfillmentListRow>> => {
      const { data } = await apiClient.get<Paginated<FulfillmentListRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
