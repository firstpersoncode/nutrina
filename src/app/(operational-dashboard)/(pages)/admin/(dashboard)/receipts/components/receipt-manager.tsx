"use client";

import Link from "next/link";
import { useReceiptStore } from "@/app/(operational-dashboard)/stores/receipts/context";
import { useReceipts } from "@/app/(operational-dashboard)/api/admin/receipts/(routes)/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { dateTime } from "@/app/(operational-dashboard)/lib/format";
import type { ReceiptListRow } from "@/app/(operational-dashboard)/api/admin/receipts/(routes)/client";

export function ReceiptManager() {
  const store = useReceiptStore();
  const query = useReceipts(store.params);
  const result = query.data ?? store.initialData;

  const columns: Column<ReceiptListRow>[] = [
    {
      key: "code",
      header: "Receipt",
      render: (r) =>
        r.code ? (
          <Link href={`/admin/receipts/${r.code}`} className="font-mono text-xs text-brand-dark hover:underline">
            {r.code}
          </Link>
        ) : <span className="font-mono text-xs">—</span>,
    },
    {
      key: "orderId",
      header: "Order",
      render: (r) => (
        <Link target="_blank" href={`/admin/orders/orders/${r.orderCode ?? r.orderId}`} className="font-mono text-xs text-brand-dark hover:underline">
          {r.orderCode ?? r.orderId.slice(0, 8)}
        </Link>
      ),
    },
    { key: "customerName", header: "Customer" },
    { key: "startedAt", header: "Started", sortable: true, render: (r) => dateTime(r.startedAt) },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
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
          placeholder="Search receipt code, order code or customer…"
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
        rowKey={(r) => r.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No receipts found."
        actions={(r) => (
          <div className="flex justify-end">
            {r.code && (
              <Link href={`/admin/receipts/${r.code}`} className="text-sm text-brand-dark hover:underline">
                View
              </Link>
            )}
          </div>
        )}
      />
    </div>
  );
}
