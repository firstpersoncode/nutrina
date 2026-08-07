"use client";

import { useDynamicForm } from "@/app/(customer-facing)/lib/use-dynamic-form";
import { DynamicFormField } from "@/app/(customer-facing)/components/dynamic-form-field";
import type { FormConfig } from "@/db/schema";

/** Blog post's own dynamic-form UI — compact card under the article body. */
export function BlogCommentForm({ formConfig, slug }: { formConfig?: FormConfig; slug: string }) {
  const form = useDynamicForm({ formConfig, entityType: "blog", slug });
  if (!formConfig?.visible || !form.fields.length) return null;

  if (form.status === "success") {
    return (
      <div className="mt-12 rounded-2xl border bg-white p-6 text-center">
        <p className="text-sm text-green-700">Thanks — we received your submission.</p>
      </div>
    );
  }

  return (
    <form onSubmit={form.submit} className="mt-12 space-y-4 rounded-2xl border bg-white p-6">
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
        className="rounded-full bg-brand px-8 py-3 font-medium text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {form.status === "submitting" ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
