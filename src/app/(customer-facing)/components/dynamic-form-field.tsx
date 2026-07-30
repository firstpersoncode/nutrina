"use client";

import type { FormFieldSpec } from "@/db/schema";
import { DynamicFormLocationField } from "./dynamic-form-location-field";
import type { LocationFieldValue } from "@/app/(customer-facing)/lib/format";

/**
 * Bare input for one dynamic-form field — no wrapper, no label, no default
 * classes. The template passes its own `className` (and layout/label) so
 * every template can have its own form UI.
 */
export function DynamicFormField({
  field,
  value,
  onChange,
  onUploadFile,
  uploading,
  className,
}: {
  field: FormFieldSpec;
  value: unknown;
  onChange: (v: unknown) => void;
  onUploadFile?: (file: File) => void;
  uploading?: boolean;
  className?: string;
}) {
  if (field.type === "textarea") {
    return (
      <textarea
        className={className}
        placeholder={field.placeholder}
        required={field.required}
        value={(value as string) ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  if (field.type === "select") {
    return (
      <select
        className={className}
        required={field.required}
        value={(value as string) ?? ""}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Select…</option>
        {(field.options ?? []).map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    );
  }
  if (field.type === "checkbox") {
    return (
      <input
        type="checkbox"
        className={className}
        checked={Boolean(value)}
        onChange={(e) => onChange(e.target.checked)}
      />
    );
  }
  if (field.type === "location") {
    return (
      <DynamicFormLocationField
        value={value as LocationFieldValue | null | undefined}
        onChange={onChange}
        buttonLabel={field.placeholder}
      />
    );
  }
  if (field.type === "file") {
    return (
      <input
        type="file"
        className={className}
        disabled={uploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && onUploadFile) onUploadFile(file);
        }}
      />
    );
  }

  const inputType =
    field.type === "number" ? "number"
    : field.type === "date" ? "date"
    : field.type === "email" ? "email"
    : field.type === "phone" ? "tel"
    : "text";

  return (
    <input
      type={inputType}
      className={className}
      placeholder={field.placeholder}
      required={field.required}
      value={(value as string) ?? ""}
      onChange={(e) =>
        onChange(field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)
      }
    />
  );
}
