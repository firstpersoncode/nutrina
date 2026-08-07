"use client";

import { useDynamicForm } from "@/app/(customer-facing)/lib/use-dynamic-form";
import { DynamicFormField } from "@/app/(customer-facing)/components/dynamic-form-field";
import type { FormConfig } from "@/db/schema";

/** Promo detail's own dynamic-form UI — e.g. claim/registration form. */
export function PromoDynamicForm({ formConfig, slug }: { formConfig?: FormConfig; slug: string }) {
  const form = useDynamicForm({ formConfig, entityType: "promo", slug });
  if (!formConfig?.visible || !form.fields.length) return null;

  if (form.status === "success") {
    return (
      <div className="mt-10 rounded-2xl border bg-brand/5 p-6 text-center">
        <p className="text-sm text-green-700">Thanks — your submission was received.</p>
      </div>
    );
  }

  return (
    <form onSubmit={form.submit} className="mt-10 space-y-4 rounded-2xl border bg-white p-6">
      {form.fields.map((f) => (
        <label key={f.id} className="block space-y-1">
          <span className="block text-sm font-medium text-gray-700">
            {f.label}
            {f.required && <span className="text-red-600"> *</span>}
          </span>
          <DynamicFormField
            field={f}
            value={form.values[f.key]}
            onChange={(v) => form.setValue(f.key, v)}
            onUploadFile={(file) => form.uploadFile(f.key, file)}
            uploading={form.uploading[f.key]}
            className="input"
          />
        </label>
      ))}
      {form.status === "error" && form.error && <p className="text-sm text-red-600">{form.error}</p>}
      <button
        disabled={form.status === "submitting"}
        className="rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {form.status === "submitting" ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
