"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/v1/auth";

export interface AdminMe {
  id: string;
  name?: string;
  accessLevel: number;
}

export const adminAuthKeys = {
  me: ["admin", "auth", "me"] as const,
};

export function useCurrentAdmin() {
  return useQuery({
    queryKey: adminAuthKeys.me,
    queryFn: async (): Promise<AdminMe> => {
      const { data } = await apiClient.get<AdminMe>(basePath);
      return data;
    },
    retry: false,
  });
}

/**
 * Client-side guard for protected pages. Triggers a client-side redirect to
 * the sign-in page when unauthenticated, or to the access-denied page when the
 * admin's access level is below `minLevel`. Returns the resolved admin (or
 * null while loading / redirecting) so the page can render nothing until ready.
 */
export function useRequireAdminPage(minLevel: number, currentPath: string) {
  const { data: admin, isLoading, isError } = useCurrentAdmin();
  const router = useRouter();

  const redirecting = isLoading
    ? false
    : !admin || isError
      ? true
      : admin.accessLevel < minLevel;

  useEffect(() => {
    if (isLoading) return;
    if (!admin || isError) {
      router.replace(
        `/admin/sign-in?redirect=${encodeURIComponent(currentPath)}`,
      );
      return;
    }
    if (admin.accessLevel < minLevel) {
      router.replace("/admin/access-denied");
    }
  }, [admin, isError, isLoading, minLevel, currentPath, router]);

  return { admin: admin ?? null, isLoading, redirecting };
}

export function useSignIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { username: string; password: string }) => {
      const { data } = await apiClient.post(basePath, input);
      return data as AdminMe;
    },
    onSuccess: (data) => {
      qc.setQueryData(adminAuthKeys.me, data);
    },
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.delete(basePath);
    },
    onSuccess: () => {
      qc.removeQueries({ queryKey: adminAuthKeys.me });
    },
  });
}
