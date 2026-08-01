"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { CourierSigninRequestRow } from "@/app/(operational-dashboard)/api/admin/couriers/repositories/courier-signin-requests";
export type { CourierSigninRequestRow };

const basePath = "/couriers/signin-requests";

export const courierSigninRequestKeys = {
  all: ["admin", "courier-signin-requests"] as const,
  list: (p: ListParams) => ["admin", "courier-signin-requests", "list", p] as const,
};

export function useCourierSigninRequests(params: ListParams) {
  return useQuery({
    queryKey: courierSigninRequestKeys.list(params),
    queryFn: async (): Promise<Paginated<CourierSigninRequestRow>> => {
      const { data } = await apiClient.get<Paginated<CourierSigninRequestRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
    refetchInterval: 10000, // poll so new requests appear promptly
  });
}
