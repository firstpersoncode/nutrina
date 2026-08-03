"use client";

import { useState } from "react";
import { usePromoStore } from "@/app/(operational-dashboard)/stores/promos/context";
import {
  usePromos,
  useCreatePromo,
} from "@/app/(operational-dashboard)/api/admin/promos/(routes)/client";
import {
  useUpdatePromo,
  useDeletePromo,
} from "@/app/(operational-dashboard)/api/admin/promos/(routes)/[id]/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { PromoForm } from "./promo-form";
import type { PromoRow } from "@/app/(operational-dashboard)/api/admin/promos/(routes)/client";

export function PromoManager({ canDelete }: { canDelete: boolean }) {
  const store = usePromoStore();
  const query = usePromos(store.params);
  const createMut = useCreatePromo();
  const deleteMut = useDeletePromo();

  const [editing, setEditing] = useState<PromoRow | null>(null);
  const [creating, setCreating] = useState(false);

  const result = query.data ?? store.initialData;

  const columns: Column<PromoRow>[] = [
    { key: "code", header: "Code", sortable: true, render: (p) => <span className="font-mono">{p.code}</span> },
    { key: "title", header: "Title", sortable: true },
    { key: "status", header: "Status", render: (p) => <span className="rounded bg-gray-100 px-2 py-0.5 text-xs">{p.status}</span> },
    {
      key: "createdAt",
      header: "Created",
      sortable: true,
      render: (p) => new Date(p.createdAt).toLocaleDateString(),
    },
    {
      key: "discount",
      header: "Discount",
      render: (p) =>
        p.discountPercent
          ? `${p.discountPercent}%`
          : p.discountAmount
            ? `Rp${p.discountAmount.toLocaleString("id-ID")}`
            : "—",
    },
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
          placeholder="Search title or code…"
          onSearch={store.setSearch}
        />
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={store.params.filters?.status ?? ""}
          onChange={(e) => store.setFilter("status", e.target.value || undefined)}
        >
          <option value="">All statuses</option>
          <option value="draft">draft</option>
          <option value="active">active</option>
          <option value="expired">expired</option>
          <option value="archived">archived</option>
        </select>
        <input
          className="rounded-md border px-3 py-2 text-sm"
          placeholder="Filter by label…"
          defaultValue={store.params.filters?.label ?? ""}
          onBlur={(e) => store.setFilter("label", e.target.value || undefined)}
        />
        <button
          onClick={() => { setCreating(true); setEditing(null); }}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          New promo
        </button>
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="New promo" maxWidth="max-w-3xl">
        <PromoForm
          pending={createMut.isPending}
          error={createMut.error?.message}
          onCancel={() => setCreating(false)}
          onSubmit={async (v) => {
            await createMut.mutateAsync(v);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit promo" maxWidth="max-w-3xl">
        {editing && <EditPromo promo={editing} onDone={() => setEditing(null)} />}
      </Modal>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(p) => p.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No promos found."
        actions={(p) => (
          <div className="flex justify-end gap-3">
            <button onClick={() => { setEditing(p); setCreating(false); }} className="text-sm text-brand-dark hover:underline">Edit</button>
            {canDelete && (
              <button
                onClick={() => { if (confirm(`Delete ${p.code}?`)) deleteMut.mutate(p.id); }}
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

function EditPromo({ promo, onDone }: { promo: PromoRow; onDone: () => void }) {
  const updateMut = useUpdatePromo(promo.id);
  return (
    <PromoForm
      initial={promo}
      pending={updateMut.isPending}
      error={updateMut.error?.message}
      onCancel={onDone}
      onSubmit={async (v) => {
        await updateMut.mutateAsync(v);
        onDone();
      }}
    />
  );
}
