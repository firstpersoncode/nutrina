"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/integration/r2/uploads";

export interface UploadResult {
  url: string;
  key: string;
}

export function useUploadFile() {
  return useMutation({
    mutationFn: async (input: {
      file: File;
      folder?: string;
    }): Promise<UploadResult> => {
      const form = new FormData();
      form.append("file", input.file);
      form.append("folder", input.folder ?? "uploads");
      const { data } = await apiClient.post<UploadResult>(basePath, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
  });
}
