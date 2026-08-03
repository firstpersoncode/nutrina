"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { featureKeys } from "../../client";

const basePath = "/features";

export function usePublishFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, unpublish }: { id: string; unpublish?: boolean }) => {
      await apiClient.post(`${basePath}/${id}/publish${unpublish ? "?unpublish=1" : ""}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: featureKeys.all }),
  });
}
