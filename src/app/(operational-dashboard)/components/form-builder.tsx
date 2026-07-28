'use client';

import { useEffect, useState } from 'react';
import { ImageUploader } from '@/app/(operational-dashboard)/components/image-uploader';
import type { FieldSpec } from '@/app/(operational-dashboard)/templates/page-templates';

type Values = Record<string, unknown>;

/** Renders a dynamic form from a template's field specs into a JSON value. */
export function FormBuilder({
  fields,
  value,
  onChange,
}: {
  fields: FieldSpec[];
  value: Values;
  onChange: (v: Values) => void;
}) {
  const set = (key: string, v: unknown) => onChange({ ...value, [key]: v });
  return (
    <div className='space-y-4'>
      {fields.map((f) => (
        <Field
          key={f.key}
          spec={f}
          value={value?.[f.key]}
          onChange={(v) => set(f.key, v)}
        />
      ))}
    </div>
  );
}

function Field({
  spec,
  value,
  onChange,
}: {
  spec: FieldSpec;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  useEffect(() => {
    if (!value && !!spec.default) {
      onChange(spec.default);
    }
  }, [value, onChange, spec.default]);

  if (spec.type === 'text') {
    return (
      <Label label={spec.label}>
        <input
          className='input'
          value={(value as string) ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      </Label>
    );
  }
  if (spec.type === 'textarea') {
    return (
      <Label label={spec.label}>
        <textarea
          className='input'
          rows={3}
          value={(value as string) ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      </Label>
    );
  }
  if (spec.type === 'number') {
    return (
      <Label label={spec.label}>
        <input
          className='input'
          type='number'
          value={value === undefined || value === null ? '' : String(value)}
          onChange={(e) =>
            onChange(e.target.value === '' ? null : Number(e.target.value))
          }
        />
      </Label>
    );
  }
  if (spec.type === 'entity') {
    return (
      <EntityCodesInput
        label={`${spec.label} — ${spec.entity} codes (comma separated)`}
        entity={spec.entity}
        value={value as { codes?: string[] } | undefined}
        onChange={onChange}
      />
    );
  }
  if (spec.type === 'image') {
    const v = (value as string) ?? '';
    return (
      <Label label={spec.label}>
        <ImageUploader
          value={v ? [v] : []}
          onChange={(urls) => onChange(urls[0] ?? '')}
          multiple={false}
          folder='pages'
          label=''
        />
      </Label>
    );
  }
  if (spec.type === 'group') {
    return (
      <CollapsibleField label={spec.label}>
        <FormBuilder
          fields={spec.fields}
          value={(value as Values) ?? {}}
          onChange={onChange}
        />
      </CollapsibleField>
    );
  }
  // array
  const items = Array.isArray(value) ? (value as Values[]) : [];
  const update = (next: Values[]) => onChange(next);
  const emptyItem = () =>
    Object.fromEntries(spec.fields.map((f) => [f.key, undefined]));
  return (
    <CollapsibleField label={spec.label}>
      <div className='space-y-3'>
        {items.map((item, i) => (
          <div key={i} className='rounded border bg-gray-50 p-3'>
            <div className='mb-2 flex items-center justify-between'>
              <span className='text-xs font-medium text-gray-500'>
                {spec.itemLabel ?? 'Item'} {i + 1}
              </span>
              <button
                type='button'
                onClick={() => update(items.filter((_, j) => j !== i))}
                className='text-xs text-red-600 hover:underline'
              >
                Remove
              </button>
            </div>
            <FormBuilder
              fields={spec.fields}
              value={item ?? {}}
              onChange={(v) => update(items.map((it, j) => (j === i ? v : it)))}
            />
          </div>
        ))}
        <button
          type='button'
          onClick={() => update([...items, emptyItem()])}
          className='rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50'
        >
          + Add {spec.itemLabel ?? 'item'}
        </button>
      </div>
    </CollapsibleField>
  );
}

// Raw text stays in local state (so commas/spaces survive typing); the parsed
// code list is what gets emitted to the form value.
function EntityCodesInput({
  label,
  entity,
  value,
  onChange,
}: {
  label: string;
  entity: string;
  value: { codes?: string[] } | undefined;
  onChange: (v: unknown) => void;
}) {
  const [text, setText] = useState((value?.codes ?? []).join(', '));
  return (
    <Label label={label}>
      <input
        className='input font-mono'
        value={text}
        placeholder={
          entity === 'products'
            ? 'PD_…, PD_…'
            : entity === 'blogs'
              ? 'BL_…, BL_…'
              : 'CODE1, CODE2'
        }
        onChange={(e) => {
          setText(e.target.value);
          onChange({
            __entity: entity,
            codes: e.target.value
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          });
        }}
      />
    </Label>
  );
}

function CollapsibleField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className='rounded-md border'>
      <button
        type='button'
        onClick={() => setOpen((o) => !o)}
        className='flex w-full items-center justify-between px-3 py-2 text-left text-sm font-medium hover:bg-gray-50'
        aria-expanded={open}
      >
        <span>{label}</span>
        <span className='text-gray-400'>{open ? '▾' : '▸'}</span>
      </button>
      {open && <div className='border-t p-3'>{children}</div>}
    </div>
  );
}

function Label({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className='block space-y-1'>
      {label && <span className='block text-sm font-medium'>{label}</span>}
      {children}
    </label>
  );
}
