"use client";

import { useState } from "react";
import Link from "next/link";
import { useDeliveryStore } from "@/app/(operational-dashboard)/stores/deliveries/context";
import {
  useDeliveries,
  useCreateDelivery,
} from "@/app/(operational-dashboard)/api/admin/deliveries/(routes)/client";
import { useDelivery } from "@/app/(operational-dashboard)/api/admin/deliveries/(routes)/[id]/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { dateTime } from "@/app/(operational-dashboard)/lib/format";
import { DeliveryActions } from "./delivery-actions";
import type { DeliveryListRow } from "@/app/(operational-dashboard)/api/admin/deliveries/(routes)/client";

export function DeliveryManager() {
  const store = useDeliveryStore();
  const query = useDeliveries(store.params);
  const createMut = useCreateDelivery();

  const [showCreate, setShowCreate] = useState(false);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<DeliveryListRow>[] = [
    {
      key: "orderId",
      header: "Order",
      render: (d) => (
        <Link target="_blank" href={`/admin/orders/orders/${d.orderCode ?? d.orderId}`} className="font-mono text-xs text-brand-dark hover:underline">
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
            <DeliveryActions code={d.code ?? d.id} status={d.status} deliveredAt={d.deliveredAt} />
          </div>
        )}
      />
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
          <div className="md:col-span-2">
            <span className="text-gray-500">Address:</span> {data.deliveryAddress}
            {data.lat != null && data.lng != null && (
              <>
                {" · "}
                <a
                  href={`https://maps.google.com/?q=${data.lat},${data.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-dark hover:underline"
                >
                  Open in Maps →
                </a>
              </>
            )}
          </div>
          <div><span className="text-gray-500">Courier:</span> {data.courier?.name ?? "unassigned"}</div>
          {data.courierLocation && (
            <div className="md:col-span-2">
              <span className="text-gray-500">Courier location:</span>{" "}
              <a
                href={`https://maps.google.com/?q=${data.courierLocation.lat},${data.courierLocation.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-dark hover:underline"
              >
                {[data.courierLocation.city, data.courierLocation.province].filter(Boolean).join(", ") || "View on map"}
                {" "}({data.courierLocation.lat.toFixed(5)}, {data.courierLocation.lng.toFixed(5)})
              </a>
            </div>
          )}
          <div><span className="text-gray-500">Scheduled:</span> {dateTime(data.scheduledAt)}</div>
          <div><span className="text-gray-500">Prepared:</span> {dateTime(data.preparedAt)}</div>
          <div><span className="text-gray-500">Picked:</span> {dateTime(data.pickedAt)}</div>
          <div><span className="text-gray-500">Delivered:</span> {dateTime(data.deliveredAt)}</div>
          <div><span className="text-gray-500">Finished:</span> {dateTime(data.finishedAt)}</div>
          <div><span className="text-gray-500">Cancelled:</span> {dateTime(data.cancelledAt)}</div>
          <div className="md:col-span-2 border-t pt-2">
            <DeliveryActions code={id} status={data.status} deliveredAt={data.deliveredAt} />
          </div>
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
  onSubmit: (v: { orderCode: string; deliveryDate: string }) => void;
  onCancel: () => void;
  pending: boolean;
  error?: string;
}) {
  const [orderCode, setOrderCode] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ orderCode, deliveryDate });
      }}
      className="space-y-3"
    >
      <input className="input" placeholder="Order code" value={orderCode} onChange={(e) => setOrderCode(e.target.value)} required />
      <p className="text-xs text-gray-500">
        Address is snapshotted from the customer&apos;s primary address at
        creation time, and the time of day comes from the order&apos;s delivery
        time. Pick the delivery date only.
      </p>
      <input className="input" type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} required />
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
