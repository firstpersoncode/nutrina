"use client";

import { useState } from "react";
import Link from "next/link";
import { useDeliveryStore } from "@/app/(operational-dashboard)/stores/deliveries/context";
import {
  useDeliveries,
  useDelivery,
  useCreateDelivery,
  usePrepareDelivery,
  useCancelDelivery,
  useFinishDelivery,
} from "@/app/(operational-dashboard)/api/admin/deliveries/services/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { dateTime } from "@/app/(operational-dashboard)/lib/format";
import type { DeliveryListRow } from "@/app/(operational-dashboard)/api/admin/deliveries/services/server";

export function DeliveryManager() {
  const store = useDeliveryStore();
  const query = useDeliveries(store.params);
  const createMut = useCreateDelivery();
  const prepareMut = usePrepareDelivery();
  const cancelMut = useCancelDelivery();
  const finishMut = useFinishDelivery();

  const [showCreate, setShowCreate] = useState(false);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<DeliveryListRow>[] = [
    {
      key: "orderId",
      header: "Order",
      render: (d) => (
        <Link href={`/admin/orders/${d.orderCode ?? d.orderId}`} className="font-mono text-xs text-brand-dark hover:underline">
          {d.orderCode ?? d.orderId.slice(0, 8)}
        </Link>
      ),
    },
    { key: "customerName", header: "Customer" },
    { key: "deliveryAddress", header: "Address", className: "max-w-xs truncate" },
    { key: "courierName", header: "Courier", render: (d) => d.courierName ?? "—" },
    { key: "scheduledAt", header: "Scheduled", sortable: true, render: (d) => dateTime(d.scheduledAt) },
    { key: "status", header: "Status", render: (d) => <StatusBadge status={d.status} /> },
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
          placeholder="Search delivery code, order code, customer or address…"
          onSearch={store.setSearch}
        />
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={store.params.filters?.status ?? ""}
          onChange={(e) => store.setFilter("status", e.target.value || undefined)}
        >
          <option value="">All statuses</option>
          {["pending", "prepared", "picked", "delivered", "finished", "cancelled"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          New delivery
        </button>
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New delivery">
        <CreateDeliveryForm
          pending={createMut.isPending}
          error={createMut.error?.message}
          onCancel={() => setShowCreate(false)}
          onSubmit={async (v) => {
            await createMut.mutateAsync(v);
            setShowCreate(false);
          }}
        />
      </Modal>

      <Modal open={!!viewingId} onClose={() => setViewingId(null)} title="Delivery details">
        {viewingId && <DeliveryDetailPanel id={viewingId} />}
      </Modal>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(d) => d.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No deliveries found."
        actions={(d) => (
          <div className="flex justify-end gap-3">
            <button onClick={() => setViewingId(d.code ?? d.id)} className="text-sm text-gray-600 hover:underline">
              View
            </button>
            {d.status === "pending" && (
              <button onClick={() => prepareMut.mutate(d.code ?? d.id)} className="text-sm text-indigo-600 hover:underline">
                Prepare
              </button>
            )}
            {d.deliveredAt && d.status !== "finished" && (
              <button onClick={() => finishMut.mutate(d.code ?? d.id)} className="text-sm text-green-600 hover:underline">
                Finish
              </button>
            )}
            {d.status !== "cancelled" && d.status !== "finished" && (
              <button
                onClick={() => { if (confirm("Cancel delivery?")) cancelMut.mutate(d.code ?? d.id); }}
                className="text-sm text-red-600 hover:underline"
              >
                Cancel
              </button>
            )}
          </div>
        )}
      />
      {(prepareMut.isError || cancelMut.isError || finishMut.isError) && (
        <p className="text-sm text-red-600">
          {prepareMut.error?.message || cancelMut.error?.message || finishMut.error?.message}
        </p>
      )}
    </div>
  );
}

function DeliveryDetailPanel({ id }: { id: string }) {
  const { data, isLoading } = useDelivery(id);
  return (
    <>
      {isLoading || !data ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : (
        <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
          <div><span className="text-gray-500">Status:</span> <StatusBadge status={data.status} /></div>
          <div><span className="text-gray-500">Customer:</span> {data.order?.customer?.name} ({data.order?.customer?.phone})</div>
          <div className="md:col-span-2"><span className="text-gray-500">Address:</span> {data.deliveryAddress}</div>
          <div><span className="text-gray-500">Courier:</span> {data.courier?.name ?? "unassigned"}</div>
          <div><span className="text-gray-500">Scheduled:</span> {dateTime(data.scheduledAt)}</div>
          <div><span className="text-gray-500">Prepared:</span> {dateTime(data.preparedAt)}</div>
          <div><span className="text-gray-500">Picked:</span> {dateTime(data.pickedAt)}</div>
          <div><span className="text-gray-500">Delivered:</span> {dateTime(data.deliveredAt)}</div>
          <div><span className="text-gray-500">Finished:</span> {dateTime(data.finishedAt)}</div>
          <div><span className="text-gray-500">Cancelled:</span> {dateTime(data.cancelledAt)}</div>
        </div>
      )}
    </>
  );
}

function CreateDeliveryForm({
  onSubmit,
  onCancel,
  pending,
  error,
}: {
  onSubmit: (v: { orderCode: string; deliveryAddress: string; scheduledAt: string }) => void;
  onCancel: () => void;
  pending: boolean;
  error?: string;
}) {
  const [orderCode, setOrderCode] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ orderCode, deliveryAddress, scheduledAt });
      }}
      className="space-y-3"
    >
      <input className="input" placeholder="Order code" value={orderCode} onChange={(e) => setOrderCode(e.target.value)} required />
      <input className="input" placeholder="Delivery address" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} required />
      <input className="input" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} required />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Creating…" : "Create"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">Cancel</button>
      </div>
    </form>
  );
}
