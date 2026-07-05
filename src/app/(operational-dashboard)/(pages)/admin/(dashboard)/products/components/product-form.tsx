"use client";

import { useState } from "react";
import { ImageUploader } from "@/app/(operational-dashboard)/components/image-uploader";
import { FormBuilder } from "@/app/(operational-dashboard)/components/form-builder";
import {
  PRODUCT_TEMPLATE_NAMES,
  getProductTemplate,
} from "@/app/(operational-dashboard)/lib/product-templates";
import { usePromos } from "@/app/(operational-dashboard)/api/admin/promos/services/client";
import type { ProductInput } from "@/app/(operational-dashboard)/api/admin/products/services/client";
import type { ProductRow } from "@/app/(operational-dashboard)/api/admin/products/services/server";

const csv = (s: string) =>
  s.split(",").map((x) => x.trim()).filter(Boolean);

export function ProductForm({
  initial,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial?: ProductRow;
  pending: boolean;
  error?: string;
  onSubmit: (v: ProductInput) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [sku, setSku] = useState(initial?.sku ?? "");
  const [status, setStatus] = useState<ProductInput["status"]>(
    initial?.status ?? "draft",
  );
  const [price, setPrice] = useState(String(initial?.price ?? 0));
  const [labels, setLabels] = useState((initial?.labels ?? []).join(", "));
  const [pictures, setPictures] = useState<string[]>(initial?.pictures ?? []);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [template, setTemplate] = useState(initial?.template ?? PRODUCT_TEMPLATE_NAMES[0] ?? "product-detail");
  const [content, setContent] = useState<Record<string, unknown>>(
    (initial?.content as Record<string, unknown>) ?? {},
  );

  const structure = getProductTemplate(template);
  const [metaTitle, setMetaTitle] = useState(initial?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(
    initial?.metaDescription ?? "",
  );
  const [metaTags, setMetaTags] = useState((initial?.metaTags ?? []).join(", "));
  const [promoId, setPromoId] = useState(initial?.promoId ?? "");

  const promosQuery = usePromos({ page: 1, pageSize: 100 });
  const promoOptions = promosQuery.data?.data ?? [];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          title,
          sku: sku || undefined,
          template,
          status,
          price: Number(price) || 0,
          labels: csv(labels),
          pictures,
          description,
          content,
          metaTitle,
          metaDescription,
          metaTags: csv(metaTags),
          promoId: promoId || null,
        });
      }}
      className="space-y-4 rounded-lg border bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Title">
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </Field>
        <Field label="SKU">
          <input className="input" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. NUT-GDB-01" />
        </Field>
        <Field label="Status">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as ProductInput["status"])}>
            <option value="draft">draft</option>
            <option value="active">active</option>
            <option value="archived">archived</option>
          </select>
        </Field>
        <Field label="Price (IDR)">
          <input className="input" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} />
        </Field>
        <Field label="Labels (comma separated)">
          <input className="input" value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="vegan, detox" />
        </Field>
        <Field label="Promo">
          <select className="input" value={promoId} onChange={(e) => setPromoId(e.target.value)}>
            <option value="">— No promo —</option>
            {promoOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} — {p.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Template">
          <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {PRODUCT_TEMPLATE_NAMES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>
      </div>

      <ImageUploader value={pictures} onChange={setPictures} folder="products" />

      <Field label="Description">
        <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>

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

      <details className="rounded border p-3">
        <summary className="cursor-pointer text-sm font-medium">SEO / meta</summary>
        <div className="mt-3 space-y-3">
          <Field label="Meta title">
            <input className="input" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
          </Field>
          <Field label="Meta description">
            <input className="input" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
          </Field>
          <Field label="Meta tags (comma separated)">
            <input className="input" value={metaTags} onChange={(e) => setMetaTags(e.target.value)} />
          </Field>
        </div>
      </details>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button disabled={pending} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Saving…" : initial ? "Update" : "Create"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">
          Cancel
        </button>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
