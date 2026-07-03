"use client";

import Link from "next/link";
import { usePaymentStore } from "@/app/(operational-dashboard)/stores/payments/context";
import { useState } from "react";
import {
  usePayments,
  usePayment,
  useMarkPaid,
  useFinishPayment,
} from "@/app/(operational-dashboard)/api/admin/payments/services/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { idr, dateTime } from "@/app/(operational-dashboard)/lib/format";
import type { PaymentListRow } from "@/app/(operational-dashboard)/api/admin/payments/services/server";

export function PaymentManager() {
  const store = usePaymentStore();
  const query = usePayments(store.params);
  const markPaidMut = useMarkPaid();
  const finishMut = useFinishPayment();
  const [viewingId, setViewingId] = useState<string | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<PaymentListRow>[] = [
    {
      key: "code",
      header: "Invoice",
      render: (p) => <span className="font-mono text-xs">{p.code ?? "—"}</span>,
    },
    {
      key: "orderId",
      header: "Order",
      render: (p) => (
        <Link href={`/admin/orders/${p.orderCode ?? p.orderId}`} className="font-mono text-xs text-brand-dark hover:underline">
          {p.orderCode ?? p.orderId.slice(0, 8)}
        </Link>
      ),
    },
    { key: "customerName", header: "Customer" },
    { key: "method", header: "Method", render: (p) => p.method ?? "—" },
    { key: "total", header: "Total", sortable: true, render: (p) => idr(p.total) },
    { key: "paidAt", header: "Paid", sortable: true, render: (p) => dateTime(p.paidAt) },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
  ];

  function toggleSort(key: string) {
    const next =
      store.params.sort === key && store.params.order === "asc" ? "desc" : "asc";
    store.setSort(key, next);
  }

  return (
    <div className="space-y-4">
      <select
        className="rounded-md border px-3 py-2 text-sm"
        value={store.params.filters?.status ?? ""}
        onChange={(e) => store.setFilter("status", e.target.value || undefined)}
      >
        <option value="">All statuses</option>
        {["pending", "paid", "finished", "expired"].map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(p) => p.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No payments found."
        actions={(p) => (
          <div className="flex justify-end gap-3">
            <button onClick={() => setViewingId(p.code ?? p.id)} className="text-sm text-gray-600 hover:underline">View</button>
            {p.status === "pending" && (
              <button onClick={() => markPaidMut.mutate(p.code ?? p.id)} className="text-sm text-green-600 hover:underline">
                Mark paid
              </button>
            )}
            {p.status === "paid" && (
              <button onClick={() => finishMut.mutate(p.code ?? p.id)} className="text-sm text-green-600 hover:underline">
                Finish
              </button>
            )}
          </div>
        )}
      />
      {viewingId && <PaymentDetailPanel id={viewingId} onClose={() => setViewingId(null)} />}
      {finishMut.isError && <p className="text-sm text-red-600">{finishMut.error.message}</p>}
    </div>
  );
}

function PaymentDetailPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, isLoading } = usePayment(id);
  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">Invoice details</h3>
        <button onClick={onClose} className="text-sm text-gray-500 hover:underline">Close</button>
      </div>
      {isLoading || !data ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : (
        <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
          <div><span className="text-gray-500">Invoice:</span> <span className="font-mono">{data.code ?? "—"}</span></div>
          <div><span className="text-gray-500">Status:</span> <StatusBadge status={data.status} /></div>
          <div><span className="text-gray-500">Customer:</span> {data.order?.customer?.name}</div>
          <div><span className="text-gray-500">Method:</span> {data.method ?? "—"}</div>
          <div><span className="text-gray-500">Total:</span> {idr(data.total)}</div>
          <div><span className="text-gray-500">Created:</span> {dateTime(data.createdAt)}</div>
          <div><span className="text-gray-500">Expires:</span> {dateTime(data.expiredAt)}</div>
          <div><span className="text-gray-500">Paid:</span> {dateTime(data.paidAt)}</div>
          <div><span className="text-gray-500">Finished:</span> {dateTime(data.finishedAt)}</div>
          <div><span className="text-gray-500">Gateway ref:</span> {data.gatewayRef ?? "—"}</div>
          {data.paymentProof && (
            <div className="md:col-span-2">
              <span className="text-gray-500">Proof:</span>{" "}
              <a href={data.paymentProof} target="_blank" rel="noopener noreferrer" className="text-brand-dark hover:underline">View image</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
