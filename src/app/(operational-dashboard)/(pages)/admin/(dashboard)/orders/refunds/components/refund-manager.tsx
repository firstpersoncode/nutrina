"use client";

import { useState } from "react";
import Link from "next/link";
import { useRefundStore } from "@/app/(operational-dashboard)/stores/refunds/context";
import { useRefunds } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/client";
import { useRefund } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/[id]/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { idr, shortDate, dateTime } from "@/app/(operational-dashboard)/lib/format";
import { fileUrl } from "@/app/(operational-dashboard)/lib/env";
import { RefundActions } from "./refund-actions";
import type { RefundListRow } from "@/app/(operational-dashboard)/api/admin/refunds/(routes)/client";

export function RefundManager() {
  const store = useRefundStore();
  const query = useRefunds(store.params);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<RefundListRow>[] = [
    {
      key: "code",
      header: "Refund",
      render: (r) => <span className="font-mono text-xs">{r.code ?? "—"}</span>,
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
    { key: "total", header: "Total", sortable: true, render: (r) => idr(r.total) },
    { key: "createdAt", header: "Requested", sortable: true, render: (r) => shortDate(r.createdAt) },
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
          placeholder="Search refund code, order code or customer…"
          onSearch={store.setSearch}
        />
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={store.params.filters?.status ?? ""}
          onChange={(e) => store.setFilter("status", e.target.value || undefined)}
        >
          <option value="">All statuses</option>
          {["requested", "refunded", "finished", "cancelled"].map((s) => (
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
        emptyMessage="No refunds found."
        actions={(r) => (
          <div className="flex justify-end gap-3">
            <button onClick={() => setViewingId(r.code ?? r.id)} className="text-sm text-gray-600 hover:underline">View</button>
            <RefundActions code={r.code ?? r.id} status={r.status} />
          </div>
        )}
      />
      <Modal open={!!viewingId} onClose={() => setViewingId(null)} title="Refund details">
        {viewingId && <RefundDetailPanel id={viewingId} />}
      </Modal>
    </div>
  );
}

function RefundDetailPanel({ id }: { id: string }) {
  const { data, isLoading } = useRefund(id);
  return (
    <>
      {isLoading || !data ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : (
        <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
          <div><span className="text-gray-500">Refund:</span> <span className="font-mono">{data.code ?? "—"}</span></div>
          <div><span className="text-gray-500">Status:</span> <StatusBadge status={data.status} /></div>
          <div><span className="text-gray-500">Customer:</span> {data.order?.customer?.name}</div>
          <div><span className="text-gray-500">Total:</span> {idr(data.total)}</div>
          <div className="md:col-span-2"><span className="text-gray-500">Reason:</span> {data.reason ?? "—"}</div>
          <div><span className="text-gray-500">Bank name:</span> {data.bankName ?? "—"}</div>
          <div><span className="text-gray-500">Account number:</span> {data.bankAccount ?? "—"}</div>
          <div className="md:col-span-2"><span className="text-gray-500">Beneficiary:</span> {data.bankAccountName ?? "—"}</div>
          <div><span className="text-gray-500">Requested:</span> {dateTime(data.createdAt)}</div>
          <div><span className="text-gray-500">Expires:</span> {dateTime(data.expiredAt)}</div>
          <div><span className="text-gray-500">Refunded:</span> {dateTime(data.refundAt)}</div>
          <div><span className="text-gray-500">Finished:</span> {dateTime(data.finishedAt)}</div>
          <div><span className="text-gray-500">Cancelled:</span> {dateTime(data.cancelledAt)}</div>
          {(() => {
            const proofs = (data.order?.receipts ?? []).flatMap((rc) => rc.refundProofs);
            if (proofs.length === 0) return null;
            return (
              <div className="md:col-span-2">
                <span className="text-gray-500">Proof:</span>{" "}
                {proofs.map((pp, i) => (
                  <a
                    key={pp.id}
                    href={fileUrl(pp.objectKey ?? pp.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mr-3 text-brand-dark hover:underline"
                  >
                    {pp.fileName ?? `Image ${i + 1}`}
                  </a>
                ))}
              </div>
            );
          })()}
          <div className="md:col-span-2 border-t pt-2">
            <RefundActions code={id} status={data.status} />
          </div>
        </div>
      )}
    </>
  );
}
