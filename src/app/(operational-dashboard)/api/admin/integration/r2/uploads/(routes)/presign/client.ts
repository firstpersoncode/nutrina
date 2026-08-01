"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/integration/r2/uploads";

export interface PresignResult {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}

export interface PresignInput {
  fileName: string;
  contentType: string;
  folder?: string;
}

export function usePresignUpload() {
  return useMutation({
    mutationFn: async (input: PresignInput): Promise<PresignResult> => {
      const { data } = await apiClient.post<PresignResult>(
        `${basePath}/presign`,
        input,
      );
      return data;
    },
  });
}

export async function putToStorage(
  uploadUrl: string,
  file: File,
): Promise<void> {
  const put = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });
  if (!put.ok) throw new Error("Upload to storage failed");
}
