"use client";

import { useState } from "react";
import { TEMPLATE_NAMES, getTemplate } from "@/app/(operational-dashboard)/templates/page-templates";
import { FormBuilder } from "@/app/(operational-dashboard)/components/form-builder";
import type { PageInput } from "@/app/(operational-dashboard)/api/services/client.pages";
import type { PageRow } from "@/app/(operational-dashboard)/api/services/client.pages";

const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
// Keeps "/" so admins can create nested paths (e.g. about/team). Lenient while
// typing (keeps a trailing "/"); trailing separators are trimmed on submit.
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9/]+/g, "-")
    .replace(/\/{2,}/g, "/")
    .replace(/-{2,}/g, "-")
    .replace(/^[-/]+/, "");
const cleanSlug = (s: string) => s.replace(/[-/]+$/, "");

export function PageForm({
  initial,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial?: PageRow;
  pending: boolean;
  error?: string;
  onSubmit: (v: PageInput) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [template, setTemplate] = useState(initial?.template ?? TEMPLATE_NAMES[0] ?? "");
  const [status, setStatus] = useState<PageInput["status"]>(initial?.status ?? "draft");
  const [isPrivate, setIsPrivate] = useState(initial?.isPrivate ?? false);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [metaTitle, setMetaTitle] = useState(initial?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(initial?.metaDescription ?? "");
  const [metaTags, setMetaTags] = useState((initial?.metaTags ?? []).join(", "));
  const [content, setContent] = useState<Record<string, unknown>>(
    (initial?.content as Record<string, unknown>) ?? {},
  );

  const structure = getTemplate(template);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          title,
          slug: cleanSlug(slug || slugify(title)),
          template,
          status,
          isPrivate,
          content,
          description,
          metaTitle,
          metaDescription,
          metaTags: csv(metaTags),
        });
      }}
      className="space-y-4 rounded-lg border bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <F label="Title">
          <input
            className="input"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!initial && !slug) setSlug(slugify(e.target.value));
            }}
            required
          />
        </F>
        <F label="Slug (URL path, e.g. about/team)">
          <input className="input" value={slug} onChange={(e) => setSlug(slugify(e.target.value))} required />
        </F>
        <F label="Template">
          <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {TEMPLATE_NAMES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </F>
        <F label="Status">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as PageInput["status"])}>
            <option value="draft">draft</option>
            <option value="published">published</option>
            <option value="archived">archived</option>
          </select>
        </F>
        <F label="Private">
          <select className="input" value={String(isPrivate)} onChange={(e) => setIsPrivate(e.target.value === "true")}>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        </F>
      </div>

      {!isPrivate && <details className="rounded border p-3">
        <summary className="cursor-pointer text-sm font-medium">SEO / meta</summary>
        <div className="mt-3 space-y-3">
          <F label="Description"><textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></F>
          <F label="Meta title"><input className="input" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} /></F>
          <F label="Meta description"><input className="input" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} /></F>
          <F label="Meta tags (comma)"><input className="input" value={metaTags} onChange={(e) => setMetaTags(e.target.value)} /></F>
        </div>
      </details>}

      <div>
        <div className="mb-2 text-sm font-semibold uppercase text-gray-400">
          Content — {template}
        </div>
        {structure ? (
          <FormBuilder fields={structure.fields} value={content} onChange={setContent} />
        ) : (
          <p className="text-sm text-red-600">Unknown template &quot;{template}&quot;.</p>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Saving…" : initial ? "Update" : "Create"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">Cancel</button>
      </div>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 0.375rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        :global(.input:focus) {
          border-color: #16a34a;
        }
      `}</style>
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
