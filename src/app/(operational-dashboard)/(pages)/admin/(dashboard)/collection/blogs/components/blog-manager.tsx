"use client";

import { useState } from "react";
import { useBlogStore } from "@/app/(operational-dashboard)/stores/blogs/context";
import {
  useBlogs,
  useCreateBlog,
} from "@/app/(operational-dashboard)/api/admin/blogs/(routes)/client";
import {
  useUpdateBlog,
  useDeleteBlog,
} from "@/app/(operational-dashboard)/api/admin/blogs/(routes)/[id]/client";
import { usePublishBlog } from "@/app/(operational-dashboard)/api/admin/blogs/(routes)/[id]/publish/client";
import {
  DataTable,
  type Column,
} from "@/app/(operational-dashboard)/components/data-table";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { Modal } from "@/app/(operational-dashboard)/components/modal";
import { shortDate } from "@/app/(operational-dashboard)/lib/format";
import { BlogForm } from "./blog-form";
import type { BlogRow } from "@/app/(operational-dashboard)/api/admin/blogs/(routes)/client";

export function BlogManager() {
  const store = useBlogStore();
  const query = useBlogs(store.params);
  const createMut = useCreateBlog();
  const deleteMut = useDeleteBlog();
  const publishMut = usePublishBlog();

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<BlogRow | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<BlogRow>[] = [
    { key: "code", header: "Code", render: (b) => <span className="font-mono text-xs">{b.code ?? "—"}</span> },
    { key: "title", header: "Title", sortable: true },
    { key: "status", header: "Status", render: (b) => <StatusBadge status={b.status} /> },
    { key: "publishedAt", header: "Published", sortable: true, render: (b) => shortDate(b.publishedAt) },
    { key: "createdAt", header: "Created", sortable: true, render: (b) => shortDate(b.createdAt) },
  ];

  function toggleSort(key: string) {
    const next =
      store.params.sort === key && store.params.order === "asc" ? "desc" : "asc";
    store.setSort(key, next);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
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
          New blog
        </button>
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="New blog" maxWidth="max-w-3xl">
        <BlogForm
          pending={createMut.isPending}
          error={createMut.error?.message}
          onCancel={() => setCreating(false)}
          onSubmit={async (v) => { await createMut.mutateAsync(v); setCreating(false); }}
        />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit blog" maxWidth="max-w-3xl">
        {editing && <EditBlog blog={editing} onDone={() => setEditing(null)} />}
      </Modal>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(b) => b.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage="No blogs found."
        actions={(b) => (
          <div className="flex justify-end gap-3">
            <button onClick={() => { setEditing(b); setCreating(false); }} className="text-sm text-brand-dark hover:underline">Edit</button>
            {b.status === "published" ? (
              <button onClick={() => publishMut.mutate({ id: b.id, unpublish: true })} className="text-sm text-amber-600 hover:underline">Unpublish</button>
            ) : (
              <button onClick={() => publishMut.mutate({ id: b.id })} className="text-sm text-green-600 hover:underline">Publish</button>
            )}
            <button
              onClick={() => { if (confirm(`Delete ${b.title}?`)) deleteMut.mutate(b.id); }}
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

function EditBlog({ blog, onDone }: { blog: BlogRow; onDone: () => void }) {
  const updateMut = useUpdateBlog(blog.id);
  return (
    <BlogForm
      initial={blog}
      pending={updateMut.isPending}
      error={updateMut.error?.message}
      onCancel={onDone}
      onSubmit={async (v) => { await updateMut.mutateAsync(v); onDone(); }}
    />
  );
}
