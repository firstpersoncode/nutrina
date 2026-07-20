"use client";

import { useApiQuery } from "@/app/(customer-facing)/lib/query";
import { queryKeys } from "@/app/(customer-facing)/lib/query-keys";
import type { Paginated } from "@/app/(customer-facing)/lib/http";
import type { PublicBlog } from "@/app/(customer-facing)/api/repositories/types";

export function useQueryBlogs(
  params: { page: number; pageSize: number },
  initialData?: Paginated<PublicBlog>,
) {
  const sp = new URLSearchParams();
  sp.set("page", String(params.page));
  sp.set("pageSize", String(params.pageSize));

  return useApiQuery<Paginated<PublicBlog>>(
    queryKeys.blogs.list(params),
    `/v1/blogs?${sp.toString()}`,
    { staleTime: 60_000, initialData },
  );
}
