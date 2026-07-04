"use client";

import { useState } from "react";
import { ImageUploader } from "@/app/(operational-dashboard)/components/image-uploader";
import type { BlogInput } from "@/app/(operational-dashboard)/api/admin/blogs/services/client";
import type { BlogRow } from "@/app/(operational-dashboard)/api/admin/blogs/services/server";

const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function BlogForm({
  initial,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial?: BlogRow;
  pending: boolean;
  error?: string;
  onSubmit: (v: BlogInput) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [status, setStatus] = useState<BlogInput["status"]>(initial?.status ?? "draft");
  const [labels, setLabels] = useState((initial?.labels ?? []).join(", "));
  const [pictures, setPictures] = useState<string[]>(initial?.pictures ?? []);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [content, setContent] = useState(initial?.content ?? "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ title, status, labels: csv(labels), pictures, description, content });
      }}
      className="space-y-4 rounded-lg border bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <F label="Title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required /></F>
        <F label="Status">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as BlogInput["status"])}>
            <option value="draft">draft</option>
            <option value="published">published</option>
            <option value="archived">archived</option>
          </select>
        </F>
        <F label="Labels (comma)"><input className="input" value={labels} onChange={(e) => setLabels(e.target.value)} /></F>
      </div>
      <ImageUploader value={pictures} onChange={setPictures} folder="blogs" />
      <F label="Description"><textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></F>
      <F label="Content (HTML / rich text)"><textarea className="input font-mono text-xs" rows={5} value={content} onChange={(e) => setContent(e.target.value)} /></F>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Saving…" : initial ? "Update" : "Create"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">Cancel</button>
      </div>
    </form>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
