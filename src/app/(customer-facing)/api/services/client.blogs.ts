"use client";

import { useLocale } from "next-intl";
import { useApiQuery } from "@/app/(customer-facing)/lib/query";
import { queryKeys } from "@/app/(customer-facing)/lib/query-keys";
import type { Paginated } from "@/app/(customer-facing)/lib/http";
import type { PublicBlog } from "@/app/(customer-facing)/api/repositories/types";

export function useQueryBlogs(
  params: { page: number; pageSize: number },
  initialData?: Paginated<PublicBlog>,
) {
  const locale = useLocale();
  const sp = new URLSearchParams();
  sp.set("page", String(params.page));
  sp.set("pageSize", String(params.pageSize));
  sp.set("locale", locale);

  return useApiQuery<Paginated<PublicBlog>>(
    queryKeys.blogs.list({ ...params, locale }),
    `/v1/blogs?${sp.toString()}`,
    { staleTime: 60_000, initialData },
  );
}
