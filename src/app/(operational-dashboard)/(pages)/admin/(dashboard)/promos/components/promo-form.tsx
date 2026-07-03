"use client";

import { useState } from "react";
import { ImageUploader } from "@/app/(operational-dashboard)/components/image-uploader";
import type { PromoInput } from "@/app/(operational-dashboard)/api/admin/promos/services/client";
import type { PromoRow } from "@/app/(operational-dashboard)/api/admin/promos/services/server";

const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
const dateInput = (d: Date | string | null | undefined) =>
  d ? new Date(d).toISOString().slice(0, 10) : "";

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
  const [startsAt, setStartsAt] = useState(dateInput(initial?.startsAt));
  const [endsAt, setEndsAt] = useState(dateInput(initial?.endsAt));
  const [applicableProducts, setApplicableProducts] = useState(
    (initial?.applicableProducts ?? []).join(", "),
  );
  const [minDays, setMinDays] = useState(String(initial?.applicableOrderMinDays ?? ""));
  const [maxDays, setMaxDays] = useState(String(initial?.applicableOrderMaxDays ?? ""));
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? ""));
  const [discountPercent, setDiscountPercent] = useState(
    String(initial?.discountPercent ?? ""),
  );
  const [discountAmount, setDiscountAmount] = useState(
    String(initial?.discountAmount ?? ""),
  );

  const num = (s: string) => (s.trim() === "" ? undefined : Number(s));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          code,
          title,
          status,
          labels: csv(labels),
          pictures,
          description,
          startsAt: startsAt || undefined,
          endsAt: endsAt || undefined,
          applicableProducts: csv(applicableProducts),
          applicableOrderMinDays: num(minDays),
          applicableOrderMaxDays: num(maxDays),
          quantity: num(quantity),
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
        <F label="Starts at"><input className="input" type="date" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} /></F>
        <F label="Ends at"><input className="input" type="date" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} /></F>
      </div>

      <ImageUploader value={pictures} onChange={setPictures} folder="promos" />

      <F label="Description"><textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></F>
      <F label="Applicable product IDs (comma)"><input className="input" value={applicableProducts} onChange={(e) => setApplicableProducts(e.target.value)} /></F>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <F label="Order min days"><input className="input" type="number" value={minDays} onChange={(e) => setMinDays(e.target.value)} /></F>
        <F label="Order max days"><input className="input" type="number" value={maxDays} onChange={(e) => setMaxDays(e.target.value)} /></F>
        <F label="Quantity"><input className="input" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></F>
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
