'use client';

import { FormBuilder } from '@/app/(operational-dashboard)/components/form-builder';
import type { FieldSpec } from '@/app/(operational-dashboard)/templates/page-templates';

const csv = (s: string) =>
  s.split(',').map((x) => x.trim()).filter(Boolean);

/**
 * The translatable fieldset rendered for one locale inside <LocaleTabs>:
 * title, description, SEO meta, and the template-driven content builder.
 * `value`/`setValue` operate on a record with keys title, description,
 * metaTitle, metaDescription, metaTags (string[]), content (Record<string,unknown>).
 */
export function TranslatableContentFields({
  value,
  setValue,
  templateFields,
  templateName,
}: {
  value: Record<string, unknown>;
  setValue: (v: Record<string, unknown>) => void;
  templateFields?: FieldSpec[];
  templateName?: string;
}) {
  const get = (k: string) => (value[k] as string | undefined) ?? '';
  const getArr = (k: string) => (Array.isArray(value[k]) ? (value[k] as string[]) : []);
  const set = (k: string, v: unknown) => setValue({ ...value, [k]: v });

  return (
    <div className='space-y-4'>
      <Field label='Title'>
        <input
          className='input'
          value={get('title')}
          onChange={(e) => set('title', e.target.value)}
        />
      </Field>

      <Field label='Description'>
        <textarea
          className='input'
          rows={2}
          value={get('description')}
          onChange={(e) => set('description', e.target.value)}
        />
      </Field>

      {templateName && (
        <div>
          <div className='mb-2 text-sm font-semibold uppercase text-gray-400'>
            Content — {templateName}
          </div>
          {templateFields ? (
            <FormBuilder
              fields={templateFields}
              value={
                (value.content as Record<string, unknown>) ??
                {}
              }
              onChange={(c) => set('content', c)}
            />
          ) : (
            <p className='text-sm text-red-600'>
              Unknown template "{templateName}".
            </p>
          )}
        </div>
      )}

      <details className='rounded border p-3'>
        <summary className='cursor-pointer text-sm font-medium'>
          SEO / meta
        </summary>
        <div className='mt-3 space-y-3'>
          <Field label='Meta title'>
            <input
              className='input'
              value={get('metaTitle')}
              onChange={(e) => set('metaTitle', e.target.value)}
            />
          </Field>
          <Field label='Meta description'>
            <input
              className='input'
              value={get('metaDescription')}
              onChange={(e) => set('metaDescription', e.target.value)}
            />
          </Field>
          <Field label='Meta tags (comma separated)'>
            <input
              className='input'
              value={getArr('metaTags').join(', ')}
              onChange={(e) =>
                set('metaTags', csv(e.target.value))
              }
            />
          </Field>
        </div>
      </details>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className='block space-y-1'>
      {label && (
        <span className='block text-sm font-medium'>{label}</span>
      )}
      {children}
    </label>
  );
}
