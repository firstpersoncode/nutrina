"use client";

import { useEffect, useState } from "react";
import { useProductStore } from "@/app/(operational-dashboard)/stores/products/context";
import {
  useProducts,
  useCreateProduct,
} from "@/app/(operational-dashboard)/api/admin/products/(routes)/client";
import {
  useUpdateProduct,
  useDeleteProduct,
} from "@/app/(operational-dashboard)/api/admin/products/(routes)/[id]/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { ProductForm } from "./product-form";
import type { ProductRow } from "@/app/(operational-dashboard)/api/admin/products/(routes)/client";
import { useSearchParams } from "next/navigation";

const idr = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export function ProductManager({ canDelete }: { canDelete: boolean }) {
  const store = useProductStore();
  const query = useProducts(store.params);
  const createMut = useCreateProduct();
  const deleteMut = useDeleteProduct();

  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [creating, setCreating] = useState(false);

  const result = query.data ?? store.initialData;

  const columns: Column<ProductRow>[] = [
    {
      key: "code",
      header: "Code",
      render: (p) => <span className="font-mono text-xs">{p.code ?? "—"}</span>,
    },
    {
      key: "title",
      header: "Title",
      sortable: true,
      render: (p) => (
        <div>
          <div className="font-medium">{p.title}</div>
          <div className="text-xs text-gray-500">{p.labels.join(", ")}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (p) => <span className="rounded bg-gray-100 px-2 py-0.5 text-xs">{p.status}</span>,
    },
    { key: "price", header: "Price", sortable: true, render: (p) => idr(p.price) },
    {
      key: "createdAt",
      header: "Created",
      sortable: true,
      render: (p) => new Date(p.createdAt).toLocaleDateString(),
    },
  ];

  function toggleSort(key: string) {
    const next =
      store.params.sort === key && store.params.order === "asc" ? "desc" : "asc";
    store.setSort(key, next);
  }

  const search = useSearchParams();

  useEffect(() => {
    if (search.get("code")) {
      store.setSearch(search.get("code") as string);
    }
  }, [search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchBar
          initial={store.params.q}
          placeholder="Search title or description…"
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
          <option value="archived">archived</option>
        </select>
        <input
          className="rounded-md border px-3 py-2 text-sm"
          placeholder="Filter by label…"
          defaultValue={store.params.filters?.label ?? ""}
          onBlur={(e) => store.setFilter("label", e.target.value || undefined)}
        />
        <button
          onClick={() => {
            setCreating(true);
            setEditing(null);
          }}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          New product
        </button>
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="New product" maxWidth="max-w-3xl">
        <ProductForm
          pending={createMut.isPending}
          error={createMut.error?.message}
          onCancel={() => setCreating(false)}
          onSubmit={async (v) => {
            await createMut.mutateAsync(v);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit product" maxWidth="max-w-3xl">
        {editing && <EditProduct product={editing} onDone={() => setEditing(null)} />}
      </Modal>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(p) => p.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No products found."
        actions={(p) => (
          <div className="flex justify-end gap-3">
            <button onClick={() => { setEditing(p); setCreating(false); }} className="text-sm text-brand-dark hover:underline">
              Edit
            </button>
            {canDelete && (
              <button
                onClick={() => {
                  if (confirm(`Delete ${p.title}?`)) deleteMut.mutate(p.code ?? p.id);
                }}
                className="text-sm text-red-600 hover:underline"
              >
                Delete
              </button>
            )}
          </div>
        )}
      />
      {deleteMut.isError && (
        <p className="text-sm text-red-600">{deleteMut.error.message}</p>
      )}
    </div>
  );
}

function EditProduct({ product, onDone }: { product: ProductRow; onDone: () => void }) {
  const updateMut = useUpdateProduct(product.code ?? product.id);
  return (
    <ProductForm
      initial={product}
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
