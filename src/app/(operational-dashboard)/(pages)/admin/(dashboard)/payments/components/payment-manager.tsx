"use client";

import Link from "next/link";
import { usePaymentStore } from "@/app/(operational-dashboard)/stores/payments/context";
import { useState } from "react";
import { apiClient } from "@/app/(operational-dashboard)/api/api-client";
import {
  usePayments,
  usePayment,
  useMarkPaid,
  useFinishPayment,
  useCancelPayment,
} from "@/app/(operational-dashboard)/api/admin/payments/services/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { idr, dateTime } from "@/app/(operational-dashboard)/lib/format";
import { fileUrl } from "@/app/(operational-dashboard)/lib/env";
import type { PaymentListRow } from "@/app/(operational-dashboard)/api/admin/payments/services/server";

export function PaymentManager() {
  const store = usePaymentStore();
  const query = usePayments(store.params);
  const finishMut = useFinishPayment();
  const cancelMut = useCancelPayment();
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [payingCode, setPayingCode] = useState<string | null>(null);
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
        <Link target="_blank" href={`/admin/orders/${p.orderCode ?? p.orderId}`} className="font-mono text-xs text-brand-dark hover:underline">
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
      <div className="flex flex-wrap items-center gap-2">
        <SearchBar
          initial={store.params.q}
          placeholder="Search invoice code, order code or customer…"
          onSearch={store.setSearch}
        />
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={store.params.filters?.status ?? ""}
          onChange={(e) => store.setFilter("status", e.target.value || undefined)}
        >
          <option value="">All statuses</option>
          {["pending", "paid", "finished", "expired", "cancelled"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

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
              <button onClick={() => setPayingCode(p.code ?? p.id)} className="text-sm text-green-600 hover:underline">
                Mark paid
              </button>
            )}
            {p.status === "paid" && (
              <button onClick={() => finishMut.mutate(p.code ?? p.id)} className="text-sm text-green-600 hover:underline">
                Finish
              </button>
            )}
            {p.status !== "finished" && p.status !== "cancelled" && (
              <button
                onClick={() => { if (confirm("Cancel payment?")) cancelMut.mutate(p.code ?? p.id); }}
                className="text-sm text-red-600 hover:underline"
              >
                Cancel
              </button>
            )}
          </div>
        )}
      />
      <Modal open={!!payingCode} onClose={() => setPayingCode(null)} title="Mark paid — upload payment proof" maxWidth="max-w-md">
        {payingCode && <MarkPaidPanel code={payingCode} onClose={() => setPayingCode(null)} />}
      </Modal>
      <Modal open={!!viewingId} onClose={() => setViewingId(null)} title="Invoice details">
        {viewingId && <PaymentDetailPanel id={viewingId} />}
      </Modal>
      {(finishMut.isError || cancelMut.isError) && (
        <p className="text-sm text-red-600">{finishMut.error?.message || cancelMut.error?.message}</p>
      )}
    </div>
  );
}

function MarkPaidPanel({ code, onClose }: { code: string; onClose: () => void }) {
  const markPaid = useMarkPaid();
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!file) { setError("Please choose the payment proof image."); return; }
    setPending(true);
    setError(null);
    try {
      // 1) ask backend for a presigned PUT url
      const { data: presign } = await apiClient.post<{
        uploadUrl: string;
        key: string;
      }>("/api/admin/uploads/presign", {
        fileName: file.name,
        contentType: file.type,
        folder: "payment-proofs",
      });
      // 2) FE uploads the file directly to the bucket
      const put = await fetch(presign.uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!put.ok) throw new Error("Upload to storage failed");
      // 3) send the object key back to mark the payment paid
      await markPaid.mutateAsync({
        code,
        key: presign.key,
        fileName: file.name,
        contentType: file.type,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to mark paid");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          onClick={submit}
          disabled={pending || !file}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Uploading…" : "Confirm paid"}
        </button>
        <button onClick={onClose} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">Cancel</button>
      </div>
    </div>
  );
}

function PaymentDetailPanel({ id }: { id: string }) {
  const { data, isLoading } = usePayment(id);
  return (
    <>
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
          <div><span className="text-gray-500">Cancelled:</span> {dateTime(data.cancelledAt)}</div>
          <div><span className="text-gray-500">Gateway ref:</span> {data.gatewayRef ?? "—"}</div>
          {(() => {
            const proofs = (data.order?.fulfillments ?? []).flatMap((f) => f.paymentProofs);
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
        </div>
      )}
    </>
  );
}
