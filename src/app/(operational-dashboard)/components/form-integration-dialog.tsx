"use client";

import { useState } from "react";
import { Modal } from "./modal";
import { useValidateSheet } from "@/app/(operational-dashboard)/api/admin/integration/google/google-sheets/(routes)/validate/client";
import { usePushSheetHeaders } from "@/app/(operational-dashboard)/api/admin/integration/google/google-sheets/(routes)/push-headers/client";
import type { FormConfig, FormFieldSpec, FormFieldType } from "@/db/schema";

const FIELD_TYPES: { value: FormFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Textarea" },
  { value: "number", label: "Number" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "select", label: "Select" },
  { value: "checkbox", label: "Checkbox" },
  { value: "date", label: "Date" },
  { value: "file", label: "File upload" },
  { value: "location", label: "Location (map + address)" },
];

const slugifyKey = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

/** Button + dialog for authoring a page/feature's dynamic customer-facing
 * form and connecting it to a Google Sheet tab. `value`/`onChange` hold the
 * config in the surrounding page/feature form's local state — it's persisted
 * together with the rest of that form on submit, same as `content`. */
export function FormIntegrationTrigger({
  value,
  onChange,
}: {
  value: FormConfig;
  onChange: (v: FormConfig) => void;
}) {
  const [open, setOpen] = useState(false);
  const fieldCount = value.fields.length;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
      >
        Form integration{fieldCount ? ` (${fieldCount} field${fieldCount === 1 ? "" : "s"})` : ""}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Form integration" maxWidth="max-w-3xl">
        <FormIntegrationEditor value={value} onChange={onChange} />
      </Modal>
    </>
  );
}

function FormIntegrationEditor({
  value,
  onChange,
}: {
  value: FormConfig;
  onChange: (v: FormConfig) => void;
}) {
  const [sheetUrl, setSheetUrl] = useState(value.sheetUrl ?? "");
  const [adding, setAdding] = useState(false);
  const validateMut = useValidateSheet();
  const pushHeadersMut = usePushSheetHeaders();

  const set = (patch: Partial<FormConfig>) => onChange({ ...value, ...patch });

  async function testConnection() {
    validateMut.reset();
    const result = await validateMut.mutateAsync(sheetUrl);
    set({ sheetUrl, spreadsheetId: result.spreadsheetId, gid: result.gid });
  }

  async function pushHeaders() {
    pushHeadersMut.reset();
    await pushHeadersMut.mutateAsync({
      sheetUrl: value.sheetUrl ?? sheetUrl,
      headers: value.fields.map((f) => f.label),
    });
  }

  function addField(type: FormFieldType) {
    const label = `New ${FIELD_TYPES.find((t) => t.value === type)?.label ?? "field"}`;
    const field: FormFieldSpec = {
      id: crypto.randomUUID(),
      type,
      label,
      key: slugifyKey(label) || `field_${value.fields.length + 1}`,
      required: false,
      ...(type === "select" ? { options: [] } : {}),
    };
    set({ fields: [...value.fields, field] });
    setAdding(false);
  }

  function updateField(id: string, patch: Partial<FormFieldSpec>) {
    set({ fields: value.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  }

  function removeField(id: string) {
    set({ fields: value.fields.filter((f) => f.id !== id) });
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="block space-y-1">
          <span className="block text-sm font-medium">Display form to customers</span>
          <select
            className="input"
            value={String(value.visible)}
            onChange={(e) => set({ visible: e.target.value === "true" })}
          >
            <option value="false">Hidden</option>
            <option value="true">Visible</option>
          </select>
        </label>
        <label className="block space-y-1">
          <span className="block text-sm font-medium">Display mode</span>
          <select
            className="input"
            value={value.displayMode}
            onChange={(e) => set({ displayMode: e.target.value as FormConfig["displayMode"] })}
          >
            <option value="inline">Inline</option>
            <option value="dialog">Dialog (button opens a popup)</option>
          </select>
        </label>
      </div>

      <div className="space-y-2 rounded-md border p-3">
        <span className="block text-sm font-medium">Google Sheet tab link</span>
        <div className="flex gap-2">
          <input
            className="input"
            placeholder="https://docs.google.com/spreadsheets/d/…/edit#gid=…"
            value={sheetUrl}
            onChange={(e) => setSheetUrl(e.target.value)}
          />
          <button
            type="button"
            disabled={!sheetUrl || validateMut.isPending}
            onClick={testConnection}
            className="whitespace-nowrap rounded-md border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
          >
            {validateMut.isPending ? "Testing…" : "Test connection"}
          </button>
        </div>
        {validateMut.isError && (
          <p className="text-sm text-red-600">{validateMut.error.message}</p>
        )}
        {validateMut.isSuccess && (
          <p className="text-sm text-green-700">Connected to tab “{validateMut.data.sheetTitle}”.</p>
        )}
        {value.spreadsheetId && !validateMut.isSuccess && (
          <p className="text-xs text-gray-500">Currently connected (gid {value.gid}). Re-test to verify.</p>
        )}
        <div>
          <button
            type="button"
            disabled={!value.spreadsheetId || !value.fields.length || pushHeadersMut.isPending}
            onClick={pushHeaders}
            className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-60"
          >
            {pushHeadersMut.isPending ? "Writing…" : "Push header row"}
          </button>
          {pushHeadersMut.isError && (
            <p className="mt-1 text-sm text-red-600">{pushHeadersMut.error.message}</p>
          )}
          {pushHeadersMut.isSuccess && (
            <p className="mt-1 text-sm text-green-700">
              {pushHeadersMut.data.added > 0
                ? `Added ${pushHeadersMut.data.added} new column${pushHeadersMut.data.added === 1 ? "" : "s"} (${pushHeadersMut.data.headers.length} total). Existing columns and data were left untouched.`
                : "Header row already up to date — nothing changed."}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <span className="block text-sm font-medium">Fields</span>
        {value.fields.map((f) => (
          <FieldRow key={f.id} field={f} onChange={(patch) => updateField(f.id, patch)} onRemove={() => removeField(f.id)} />
        ))}

        {adding ? (
          <div className="flex flex-wrap gap-2 rounded-md border p-2">
            {FIELD_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => addField(t.value)}
                className="rounded-md border px-2 py-1 text-xs hover:bg-gray-50"
              >
                {t.label}
              </button>
            ))}
            <button type="button" onClick={() => setAdding(false)} className="text-xs text-gray-500 hover:underline">
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            + Add field
          </button>
        )}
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
    </div>
  );
}

function FieldRow({
  field,
  onChange,
  onRemove,
}: {
  field: FormFieldSpec;
  onChange: (patch: Partial<FormFieldSpec>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="space-y-2 rounded-md border bg-gray-50 p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase text-gray-500">{field.type}</span>
        <button type="button" onClick={onRemove} className="text-xs text-red-600 hover:underline">
          Remove
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <label className="block space-y-1">
          <span className="block text-xs text-gray-500">Label</span>
          <input
            className="input"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs text-gray-500">Key (sheet column)</span>
          <input
            className="input font-mono"
            value={field.key}
            onChange={(e) => onChange({ key: slugifyKey(e.target.value) })}
          />
        </label>
      </div>
      {field.type === "select" && (
        <label className="block space-y-1">
          <span className="block text-xs text-gray-500">Options (comma separated)</span>
          <input
            className="input"
            value={(field.options ?? []).join(", ")}
            onChange={(e) =>
              onChange({
                options: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </label>
      )}
      {["text", "textarea", "number", "email", "phone"].includes(field.type) && (
        <label className="block space-y-1">
          <span className="block text-xs text-gray-500">Placeholder</span>
          <input
            className="input"
            value={field.placeholder ?? ""}
            onChange={(e) => onChange({ placeholder: e.target.value })}
          />
        </label>
      )}
      {field.type === "location" && (
        <label className="block space-y-1">
          <span className="block text-xs text-gray-500">Button caption (optional)</span>
          <input
            className="input"
            placeholder="Share my location"
            value={field.placeholder ?? ""}
            onChange={(e) => onChange({ placeholder: e.target.value })}
          />
        </label>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={field.required ?? false}
          onChange={(e) => onChange({ required: e.target.checked })}
        />
        Required
      </label>
    </div>
  );
}
