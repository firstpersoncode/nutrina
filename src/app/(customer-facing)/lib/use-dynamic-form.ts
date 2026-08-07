"use client";

import { useState } from "react";
import { apiClient } from "@/app/(customer-facing)/lib/api-client";
import type { FormConfig, FormFieldSpec } from "@/db/schema";

type Values = Record<string, unknown>;
export type DynamicFormStatus = "idle" | "submitting" | "success" | "error";

function isLocationEmpty(v: unknown): boolean {
  const loc = v as { lat?: unknown; lng?: unknown } | null | undefined;
  return typeof loc?.lat !== "number" || typeof loc?.lng !== "number";
}

function validate(fields: FormFieldSpec[], values: Values): string | null {
  for (const f of fields) {
    const v = values[f.key];
    const empty = f.type === "location" ? isLocationEmpty(v) : v === undefined || v === null || v === "";
    if (f.required && empty) return `${f.label} is required`;
    if (empty) continue;
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) {
      return `${f.label} must be a valid email`;
    }
    if (f.type === "number" && Number.isNaN(Number(v))) {
      return `${f.label} must be a number`;
    }
  }
  return null;
}

/**
 * Headless state/logic for an admin-configured dynamic form (see
 * `FormConfig`). Renders nothing — the template owns all markup and styling,
 * composing this with `DynamicFormField` (or its own inputs entirely).
 */
export function useDynamicForm({
  formConfig,
  entityType,
  slug,
}: {
  formConfig?: FormConfig | null;
  entityType: "page" | "feature" | "blog" | "promo" | "product";
  slug: string;
}) {
  const [values, setValues] = useState<Values>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<DynamicFormStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const fields = formConfig?.fields ?? [];

  const setValue = (key: string, v: unknown) => setValues((prev) => ({ ...prev, [key]: v }));

  async function uploadFile(key: string, file: File) {
    setUploading((prev) => ({ ...prev, [key]: true }));
    setError(null);
    try {
      const { data } = await apiClient.post("/integration/r2/uploads/presign", {
        fileName: file.name,
        contentType: file.type,
      });
      await fetch(data.uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      setValue(key, data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading((prev) => ({ ...prev, [key]: false }));
    }
  }

  async function submit(e?: { preventDefault?: () => void }) {
    e?.preventDefault?.();
    setError(null);
    const validationError = validate(fields, values);
    if (validationError) {
      setStatus("error");
      setError(validationError);
      return;
    }
    setStatus("submitting");
    try {
      await apiClient.post("/integration/google/google-sheets/submit", { entityType, slug, data: values });
      setStatus("success");
      setValues({});
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Submission failed — please try again");
    }
  }

  function reset() {
    setValues({});
    setStatus("idle");
    setError(null);
  }

  return { fields, values, setValue, uploadFile, uploading, submit, status, error, reset };
}
