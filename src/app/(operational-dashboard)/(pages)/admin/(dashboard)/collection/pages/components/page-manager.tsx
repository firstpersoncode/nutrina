"use client";

import { useState } from "react";
import { usePageStore } from "@/app/(operational-dashboard)/stores/pages/context";
import {
  usePages,
  useCreatePage,
} from "@/app/(operational-dashboard)/api/admin/pages/(routes)/client";
import {
  useUpdatePage,
  useDeletePage,
} from "@/app/(operational-dashboard)/api/admin/pages/(routes)/[id]/client";
import { usePublishPage } from "@/app/(operational-dashboard)/api/admin/pages/(routes)/[id]/publish/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { SearchBar } from "@/app/(operational-dashboard)/components/search-bar";
import { shortDate } from "@/app/(operational-dashboard)/lib/format";
import { PageForm } from "./page-form";
import type { PageRow } from "@/app/(operational-dashboard)/api/admin/pages/(routes)/client";

export function PageManager() {
  const store = usePageStore();
  const query = usePages(store.params);
  const createMut = useCreatePage();
  const deleteMut = useDeletePage();
  const publishMut = usePublishPage();

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PageRow | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<PageRow>[] = [
    { key: "code", header: "Code", render: (p) => <span className="font-mono text-xs">{p.code ?? "—"}</span> },
    { key: "title", header: "Title", sortable: true },
    {
      key: "slug",
      header: "Slug",
      sortable: true,
      render: (p) => (
        <a href={`/${p.slug}`} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-brand-dark hover:underline">
          /{p.slug}
        </a>
      ),
    },
    { key: "template", header: "Template", render: (p) => <span className="text-xs">{p.template}</span> },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
    { key: "createdAt", header: "Created", sortable: true, render: (p) => shortDate(p.createdAt) },
  ];

  function toggleSort(key: string) {
    const next = store.params.sort === key && store.params.order === "asc" ? "desc" : "asc";
    store.setSort(key, next);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchBar initial={store.params.q} placeholder="Search title or slug…" onSearch={store.setSearch} />
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={store.params.filters?.status ?? ""}
          onChange={(e) => store.setFilter("status", e.target.value || undefined)}
        >
          <option value="">All statuses</option>
          {["draft", "published", "archived"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="flex-1" />
        <button
          onClick={() => { setCreating(true); setEditing(null); }}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          New page
        </button>
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="New page" maxWidth="max-w-3xl">
        <PageForm
          pending={createMut.isPending}
          error={createMut.error?.message}
          onCancel={() => setCreating(false)}
          onSubmit={async (v) => { await createMut.mutateAsync(v); setCreating(false); }}
        />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit page" maxWidth="max-w-3xl">
        {editing && <EditPage page={editing} onDone={() => setEditing(null)} />}
      </Modal>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(p) => p.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No pages found."
        actions={(p) => (
          <div className="flex justify-end gap-3">
            <button onClick={() => { setEditing(p); setCreating(false); }} className="text-sm text-brand-dark hover:underline">Edit</button>
            {p.status === "published" ? (
              <button onClick={() => publishMut.mutate({ id: p.id, unpublish: true })} className="text-sm text-amber-600 hover:underline">Unpublish</button>
            ) : (
              <button onClick={() => publishMut.mutate({ id: p.id })} className="text-sm text-green-600 hover:underline">Publish</button>
            )}
            <button
              onClick={() => { if (confirm(`Delete ${p.title}?`)) deleteMut.mutate(p.id); }}
              className="text-sm text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        )}
      />
    </div>
  );
}

function EditPage({ page, onDone }: { page: PageRow; onDone: () => void }) {
  const updateMut = useUpdatePage(page.id);
  return (
    <PageForm
      initial={page}
      pending={updateMut.isPending}
      error={updateMut.error?.message}
      onCancel={onDone}
      onSubmit={async (v) => { await updateMut.mutateAsync(v); onDone(); }}
    />
  );
}
