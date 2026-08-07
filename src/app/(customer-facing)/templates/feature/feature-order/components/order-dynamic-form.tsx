'use client';

import { useDynamicForm } from '@/app/(customer-facing)/lib/use-dynamic-form';
import { DynamicFormField } from '@/app/(customer-facing)/components/dynamic-form-field';
import type { FormConfig } from '@/db/schema';

/** Order feature's own dynamic-form UI — compact fields under the order
 * summary card, distinct layout from the contact page's. */
export function OrderDynamicForm({ formConfig, slug }: { formConfig?: FormConfig; slug: string }) {
  const form = useDynamicForm({ formConfig, entityType: 'feature', slug });
  if (!formConfig?.visible || !form.fields.length) return null;

  if (form.status === 'success') {
    return <p className='mt-6 text-sm text-green-700'>Thanks — your submission was received.</p>;
  }

  return (
    <form onSubmit={form.submit} className='mt-6 space-y-3 rounded-lg border bg-white p-4'>
      {form.fields.map((f) => (
        <div key={f.id} className='space-y-1'>
          <label className='text-sm font-medium'>
            {f.label}
            {f.required && <span className='text-red-600'> *</span>}
          </label>
          <DynamicFormField
            field={f}
            value={form.values[f.key]}
            onChange={(v) => form.setValue(f.key, v)}
            onUploadFile={(file) => form.uploadFile(f.key, file)}
            uploading={form.uploading[f.key]}
            className='input'
          />
        </div>
      ))}
      {form.status === 'error' && form.error && <p className='text-sm text-red-600'>{form.error}</p>}
      <button
        disabled={form.status === 'submitting'}
        className='w-full rounded-md bg-brand px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60'
      >
        {form.status === 'submitting' ? 'Submitting…' : 'Submit'}
      </button>
    </form>
  );
}
