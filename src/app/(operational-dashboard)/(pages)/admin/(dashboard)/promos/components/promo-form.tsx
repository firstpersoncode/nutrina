"use client";

import { useState } from "react";
import { ImageUploader } from "@/app/(operational-dashboard)/components/image-uploader";
import { FormBuilder } from "@/app/(operational-dashboard)/components/form-builder";
import {
  PROMO_TEMPLATE_NAMES,
  getPromoTemplate,
} from "@/app/(operational-dashboard)/lib/promo-templates";
import type { PromoInput } from "@/app/(operational-dashboard)/api/admin/promos/services/client";
import type { PromoRow } from "@/app/(operational-dashboard)/api/admin/promos/services/server";

const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function PromoForm({
  initial,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial?: PromoRow;
  pending: boolean;
  error?: string;
  onSubmit: (v: PromoInput) => void;
  onCancel: () => void;
}) {
  const [code, setCode] = useState(initial?.code ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [status, setStatus] = useState<PromoInput["status"]>(initial?.status ?? "draft");
  const [labels, setLabels] = useState((initial?.labels ?? []).join(", "));
  const [pictures, setPictures] = useState<string[]>(initial?.pictures ?? []);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [template, setTemplate] = useState(initial?.template ?? PROMO_TEMPLATE_NAMES[0] ?? "promo-detail");
  const [content, setContent] = useState<Record<string, unknown>>(
    (initial?.content as Record<string, unknown>) ?? {},
  );
  const [discountPercent, setDiscountPercent] = useState(
    String(initial?.discountPercent ?? ""),
  );
  const [discountAmount, setDiscountAmount] = useState(
    String(initial?.discountAmount ?? ""),
  );

  const num = (s: string) => (s.trim() === "" ? undefined : Number(s));
  const structure = getPromoTemplate(template);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          code,
          title,
          template,
          status,
          labels: csv(labels),
          pictures,
          description,
          content,
          discountPercent: num(discountPercent),
          discountAmount: num(discountAmount),
        });
      }}
      className="space-y-4 rounded-lg border bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <F label="Code"><input className="input" value={code} onChange={(e) => setCode(e.target.value)} required /></F>
        <F label="Title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required /></F>
        <F label="Status">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as PromoInput["status"])}>
            <option value="draft">draft</option>
            <option value="active">active</option>
            <option value="expired">expired</option>
            <option value="archived">archived</option>
          </select>
        </F>
        <F label="Labels (comma)"><input className="input" value={labels} onChange={(e) => setLabels(e.target.value)} /></F>
        <F label="Template">
          <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {PROMO_TEMPLATE_NAMES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </F>
      </div>

      <ImageUploader value={pictures} onChange={setPictures} folder="promos" />

      <F label="Description"><textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></F>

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

      <p className="text-xs text-gray-500">
        Assign this promo to products from the Product manager. A promo is just a
        discount — set percent or a flat IDR amount.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <F label="Discount %"><input className="input" type="number" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} /></F>
        <F label="Discount IDR"><input className="input" type="number" value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} /></F>
      </div>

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
