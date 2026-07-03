"use client";

import Link from "next/link";
import { useOrderStore } from "@/app/(operational-dashboard)/stores/orders/context";
import {
  useOrders,
  useCancelOrder,
} from "@/app/(operational-dashboard)/api/admin/orders/services/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { idr, shortDate } from "@/app/(operational-dashboard)/lib/format";
import { OrderLinkGenerator } from "./order-link-generator";
import type { OrderListRow } from "@/app/(operational-dashboard)/api/admin/orders/services/server";

export function OrderManager() {
  const store = useOrderStore();
  const query = useOrders(store.params);
  const cancelMut = useCancelOrder();
  const result = query.data ?? store.initialData;

  const columns: Column<OrderListRow>[] = [
    {
      key: "id",
      header: "Order",
      render: (o) => (
        <Link href={`/admin/orders/${o.code ?? o.id}`} className="font-mono text-xs text-brand-dark hover:underline">
          {o.code ?? o.id.slice(0, 8)}
        </Link>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (o) => (
        <div>
          <div className="font-medium">{o.customerName}</div>
          <div className="text-xs text-gray-500">{o.customerEmail}</div>
        </div>
      ),
    },
    { key: "status", header: "Status", render: (o) => <StatusBadge status={o.status} /> },
    { key: "total", header: "Total", sortable: true, render: (o) => idr(o.total) },
    { key: "startsAt", header: "Starts", sortable: true, render: (o) => shortDate(o.startsAt) },
    { key: "createdAt", header: "Created", sortable: true, render: (o) => shortDate(o.createdAt) },
  ];

  function toggleSort(key: string) {
    const next =
      store.params.sort === key && store.params.order === "asc" ? "desc" : "asc";
    store.setSort(key, next);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={store.params.filters?.status ?? ""}
          onChange={(e) => store.setFilter("status", e.target.value || undefined)}
        >
          <option value="">All statuses</option>
          <option value="pending">pending</option>
          <option value="active">active</option>
          <option value="completed">completed</option>
          <option value="cancelled">cancelled</option>
        </select>
        <OrderLinkGenerator />
      </div>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(o) => o.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No orders found."
        actions={(o) => (
          <div className="flex justify-end gap-3">
            <Link href={`/admin/orders/${o.code ?? o.id}`} className="text-sm text-brand-dark hover:underline">
              View
            </Link>
            {o.status !== "cancelled" && (
              <button
                onClick={() => {
                  if (confirm("Cancel this order?")) cancelMut.mutate(o.code ?? o.id);
                }}
                className="text-sm text-red-600 hover:underline"
              >
                Cancel
              </button>
            )}
          </div>
        )}
      />
      {cancelMut.isError && <p className="text-sm text-red-600">{cancelMut.error.message}</p>}
    </div>
  );
}
