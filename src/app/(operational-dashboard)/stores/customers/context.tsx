"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import type { CustomerRow } from "@/app/(operational-dashboard)/api/admin/customers/services/server";
import type { CustomerListParams } from "@/app/(operational-dashboard)/api/admin/customers/services/client";

interface CustomerStoreValue {
  params: CustomerListParams;
  setPage: (page: number) => void;
  setSearch: (q: string) => void;
  setSort: (sort: string, order: "asc" | "desc") => void;
  /** SSR-hydrated first page; client query takes over after interaction. */
  initialData: Paginated<CustomerRow>;
}

const CustomerStoreContext = createContext<CustomerStoreValue | null>(null);

export function CustomerStoreProvider({
  children,
  initialParams,
  initialData,
}: {
  children: ReactNode;
  initialParams: CustomerListParams;
  initialData: Paginated<CustomerRow>;
}) {
  const [params, setParams] = useState<CustomerListParams>(initialParams);

  const value = useMemo<CustomerStoreValue>(
    () => ({
      params,
      initialData,
      setPage: (page) => setParams((p) => ({ ...p, page })),
      setSearch: (q) => setParams((p) => ({ ...p, q, page: 1 })),
      setSort: (sort, order) => setParams((p) => ({ ...p, sort, order })),
    }),
    [params, initialData],
  );

  return (
    <CustomerStoreContext.Provider value={value}>
      {children}
    </CustomerStoreContext.Provider>
  );
}

export function useCustomerStore(): CustomerStoreValue {
  const ctx = useContext(CustomerStoreContext);
  if (!ctx) {
    throw new Error("useCustomerStore must be used within CustomerStoreProvider");
  }
  return ctx;
}
