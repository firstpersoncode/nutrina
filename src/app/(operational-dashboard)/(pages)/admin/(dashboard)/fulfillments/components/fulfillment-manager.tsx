"use client";

import Link from "next/link";
import { useFulfillmentStore } from "@/app/(operational-dashboard)/stores/fulfillments/context";
import { useFulfillments } from "@/app/(operational-dashboard)/api/admin/fulfillments/(routes)/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { dateTime } from "@/app/(operational-dashboard)/lib/format";
import type { FulfillmentListRow } from "@/app/(operational-dashboard)/api/admin/fulfillments/(routes)/client";

export function FulfillmentManager() {
  const store = useFulfillmentStore();
  const query = useFulfillments(store.params);
  const result = query.data ?? store.initialData;

  const columns: Column<FulfillmentListRow>[] = [
    {
      key: "code",
      header: "Fulfillment",
      render: (f) =>
        f.code ? (
          <Link href={`/admin/fulfillments/${f.code}`} className="font-mono text-xs text-brand-dark hover:underline">
            {f.code}
          </Link>
        ) : <span className="font-mono text-xs">—</span>,
    },
    {
      key: "orderId",
      header: "Order",
      render: (f) => (
        <Link target="_blank" href={`/admin/orders/orders/${f.orderCode ?? f.orderId}`} className="font-mono text-xs text-brand-dark hover:underline">
          {f.orderCode ?? f.orderId.slice(0, 8)}
        </Link>
      ),
    },
    { key: "customerName", header: "Customer" },
    { key: "startedAt", header: "Started", sortable: true, render: (f) => dateTime(f.startedAt) },
    { key: "status", header: "Status", render: (f) => <StatusBadge status={f.status} /> },
  ];

  function toggleSort(key: string) {
    const next =
      store.params.sort === key && store.params.order === "asc" ? "desc" : "asc";
    store.setSort(key, next);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchBar
          initial={store.params.q}
          placeholder="Search fulfillment code, order code or customer…"
          onSearch={store.setSearch}
        />
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={store.params.filters?.status ?? ""}
          onChange={(e) => store.setFilter("status", e.target.value || undefined)}
        >
          <option value="">All statuses</option>
          {["active", "completed", "cancelled"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(f) => f.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No fulfillments found."
        actions={(f) => (
          <div className="flex justify-end">
            {f.code && (
              <Link href={`/admin/fulfillments/${f.code}`} className="text-sm text-brand-dark hover:underline">
                View
              </Link>
            )}
          </div>
        )}
      />
    </div>
  );
}
