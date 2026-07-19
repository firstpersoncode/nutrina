"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";

export interface ListParams {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  // arbitrary extra filters (label, status, etc.)
  filters?: Record<string, string | undefined>;
}

export interface ListStoreValue<T> {
  params: ListParams;
  initialData: Paginated<T>;
  setPage: (page: number) => void;
  setSearch: (q: string) => void;
  setSort: (sort: string, order: "asc" | "desc") => void;
  setFilter: (key: string, value: string | undefined) => void;
}

/**
 * Factory producing a typed list store (React Context). Each admin resource
 * creates one and exposes it from its `stores/<name>/context.tsx`.
 */
export function createListStore<T>(label: string) {
  const Ctx = createContext<ListStoreValue<T> | null>(null);

  function Provider({
    children,
    initialParams,
    initialData,
  }: {
    children: ReactNode;
    initialParams: ListParams;
    initialData?: Paginated<T>;
  }) {
    const [params, setParams] = useState<ListParams>(initialParams);

    const value = useMemo<ListStoreValue<T>>(
      () => ({
        params,
        initialData: initialData ?? {
          data: [],
          page: initialParams.page,
          pageSize: initialParams.pageSize,
          total: 0,
          totalPages: 0,
        },
        setPage: (page) => setParams((p) => ({ ...p, page })),
        setSearch: (q) => setParams((p) => ({ ...p, q, page: 1 })),
        setSort: (sort, order) => setParams((p) => ({ ...p, sort, order })),
        setFilter: (key, val) =>
          setParams((p) => ({
            ...p,
            page: 1,
            filters: { ...p.filters, [key]: val },
          })),
      }),
      [params, initialData, initialParams],
    );

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
  }

  function useStore(): ListStoreValue<T> {
    const ctx = useContext(Ctx);
    if (!ctx) throw new Error(`${label} store used outside its provider`);
    return ctx;
  }

  return { Provider, useStore };
}

/** Serialize list params to a query string for the API client. */
export function listParamsToQuery(p: ListParams): string {
  const sp = new URLSearchParams();
  sp.set("page", String(p.page));
  sp.set("pageSize", String(p.pageSize));
  if (p.sort) sp.set("sort", p.sort);
  if (p.order) sp.set("order", p.order);
  if (p.q) sp.set("q", p.q);
  for (const [k, v] of Object.entries(p.filters ?? {})) {
    if (v) sp.set(k, v);
  }
  return sp.toString();
}
