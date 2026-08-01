"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { FulfillmentDetail } from "@/app/(operational-dashboard)/api/admin/fulfillments/repositories/fulfillments";
import { fulfillmentKeys } from "../client";
export type { FulfillmentDetail };

const basePath = "/fulfillments";

export function useFulfillment(id: string | null) {
  return useQuery({
    queryKey: fulfillmentKeys.detail(id ?? ""),
    enabled: !!id,
    queryFn: async (): Promise<FulfillmentDetail> => {
      const { data } = await apiClient.get<FulfillmentDetail>(
        `${basePath}/${id}`,
      );
      return data;
    },
  });
}
