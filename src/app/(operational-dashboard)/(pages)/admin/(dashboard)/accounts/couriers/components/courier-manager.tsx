"use client";

import { useState } from "react";
import { useCourierStore } from "@/app/(operational-dashboard)/stores/couriers/context";
import {
  useCouriers,
  useCreateCourier,
  type CourierRow,
} from "@/app/(operational-dashboard)/api/admin/couriers/(routes)/client";
import {
  useUpdateCourier,
  useDeleteCourier,
} from "@/app/(operational-dashboard)/api/admin/couriers/(routes)/[id]/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { shortDate } from "@/app/(operational-dashboard)/lib/format";

const columns: Column<CourierRow>[] = [
  { key: "name", header: "Name", sortable: true },
  { key: "phone", header: "Phone (WhatsApp)" },
  { key: "createdAt", header: "Created", sortable: true, render: (c) => shortDate(c.createdAt) },
];

export function CourierManager({ canDelete }: { canDelete: boolean }) {
  const store = useCourierStore();
  const query = useCouriers(store.params);
  const createMut = useCreateCourier();
  const deleteMut = useDeleteCourier();

  const [search, setSearch] = useState(store.params.q ?? "");
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<CourierRow | null>(null);

  const result = query.data ?? store.initialData;

  function toggleSort(key: string) {
    const next =
      store.params.sort === key && store.params.order === "asc" ? "desc" : "asc";
    store.setSort(key, next);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <form
          onSubmit={(e) => { e.preventDefault(); store.setSearch(search); }}
          className="flex flex-1 gap-2"
        >
          <input
            className="w-full max-w-sm rounded-md border px-3 py-2 text-sm outline-none focus:border-brand"
            placeholder="Search name or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50">Search</button>
        </form>
        <button
          onClick={() => { setShowCreate((v) => !v); setEditing(null); }}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          New courier
        </button>
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New courier">
        <CourierForm
          pending={createMut.isPending}
          error={createMut.error?.message}
          onCancel={() => setShowCreate(false)}
          onSubmit={async (v) => { await createMut.mutateAsync(v); setShowCreate(false); }}
        />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit courier">
        {editing && <EditCourier courier={editing} onDone={() => setEditing(null)} />}
      </Modal>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(c) => c.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No couriers found."
        actions={(c) => (
          <div className="flex justify-end gap-3">
            <button onClick={() => { setEditing(c); setShowCreate(false); }} className="text-sm text-brand-dark hover:underline">Edit</button>
            {canDelete && (
              <button
                onClick={() => { if (confirm(`Delete ${c.name}?`)) deleteMut.mutate(c.id); }}
                className="text-sm text-red-600 hover:underline"
              >
                Delete
              </button>
            )}
          </div>
        )}
      />
      {deleteMut.isError && <p className="text-sm text-red-600">{deleteMut.error.message}</p>}
    </div>
  );
}

function EditCourier({ courier, onDone }: { courier: CourierRow; onDone: () => void }) {
  const updateMut = useUpdateCourier(courier.id);
  return (
    <CourierForm
      initial={courier}
      pending={updateMut.isPending}
      error={updateMut.error?.message}
      onCancel={onDone}
      onSubmit={async (v) => { await updateMut.mutateAsync(v); onDone(); }}
    />
  );
}

function CourierForm({
  initial,
  onSubmit,
  onCancel,
  pending,
  error,
}: {
  initial?: CourierRow;
  onSubmit: (v: { name: string; phone: string }) => void;
  onCancel: () => void;
  pending: boolean;
  error?: string;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit({ name, phone }); }}
      className="grid grid-cols-1 gap-3 rounded-lg border bg-white p-4 md:grid-cols-3"
    >
      <input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className="input" placeholder="Phone (WhatsApp)" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Saving…" : initial ? "Update" : "Create"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">Cancel</button>
      </div>
      {error && <p className="col-span-full text-sm text-red-600">{error}</p>}
    </form>
  );
}
