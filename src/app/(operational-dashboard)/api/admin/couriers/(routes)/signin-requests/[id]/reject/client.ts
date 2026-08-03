"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { courierSigninRequestKeys } from "../../client";

const basePath = "/couriers/signin-requests";

export function useRejectCourierSigninRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/reject`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierSigninRequestKeys.all }),
  });
}
