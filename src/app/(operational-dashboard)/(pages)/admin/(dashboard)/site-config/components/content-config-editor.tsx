'use client';

import { useEffect, useState } from 'react';
import {
  useSiteConfig,
  useUpdateSiteConfig,
} from '@/app/(operational-dashboard)/api/services/client.content';
import { FormBuilder } from '@/app/(operational-dashboard)/components/form-builder';
import type { FieldSpec } from '@/app/(operational-dashboard)/templates/page-templates';
import type { SiteConfigRow } from '@/app/(operational-dashboard)/api/services/client.content';

// Branding + chrome only; page content lives in CMS > Pages.
const FIELDS: FieldSpec[] = [
  { type: 'text', key: 'companyName', label: 'Company name' },
  { type: 'image', key: 'logo', label: 'Logo' },
  {
    type: 'array',
    key: 'navigations',
    label: 'Header navigation',
    itemLabel: 'Menu',
    fields: [
      { type: 'text', key: 'label', label: 'Label' },
      { type: 'text', key: 'href', label: 'Href (e.g. /products)' },
      {
        type: 'array',
        key: 'children',
        label: 'Dropdown items (optional)',
        itemLabel: 'Item',
        fields: [
          { type: 'text', key: 'label', label: 'Label' },
          { type: 'text', key: 'href', label: 'Href' },
        ],
      },
    ],
  },
  {
    type: 'array',
    key: 'footerLinks',
    label: 'Footer link columns',
    itemLabel: 'Column',
    fields: [
      { type: 'text', key: 'title', label: 'Column title' },
      {
        type: 'array',
        key: 'links',
        label: 'Links',
        itemLabel: 'Link',
        fields: [
          { type: 'text', key: 'label', label: 'Label' },
          { type: 'text', key: 'href', label: 'Href' },
        ],
      },
    ],
  },
  { type: 'textarea', key: 'footerText', label: 'Footer text' },
  { type: 'text', key: 'contactWhatsapp', label: 'Contact Whatsapp' },
];

export function ContentConfigEditor({ initial }: { initial?: SiteConfigRow }) {
  const { data } = useSiteConfig(initial);
  const config = data ?? initial;
  const updateMut = useUpdateSiteConfig();

  const [value, setValue] = useState<Record<string, unknown>>({
    companyName: config?.companyName,
    logo: config?.logo ?? '',
    navigations: config?.navigations ?? [],
    footerLinks: config?.footerLinks ?? [],
    footerText: config?.footerText ?? '',
    contactWhatsapp: config?.contactWhatsapp ?? '',
  });

  async function save() {
    await updateMut.mutateAsync({
      companyName: String(value.companyName ?? '').trim() || 'Nutrina',
      logo: (value.logo as string) || null,
      navigations: (value.navigations as SiteConfigRow['navigations']) ?? [],
      footerLinks: (value.footerLinks as SiteConfigRow['footerLinks']) ?? [],
      footerText: (value.footerText as string) || null,
      contactWhatsapp: (value.contactWhatsapp as string) || null,
    });
  }

  useEffect(() => {
    setValue({
      companyName: config?.companyName,
      logo: config?.logo ?? '',
      navigations: config?.navigations ?? [],
      footerLinks: config?.footerLinks ?? [],
      footerText: config?.footerText ?? '',
      contactWhatsapp: config?.contactWhatsapp ?? '',
    });
  }, [config]);

  return (
    <div className='space-y-4 rounded-lg border bg-white p-4'>
      <FormBuilder fields={FIELDS} value={value} onChange={setValue} />

      <div className='flex items-center gap-3'>
        <button
          onClick={save}
          disabled={updateMut.isPending}
          className='rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60'
        >
          {updateMut.isPending ? 'Saving…' : 'Save configuration'}
        </button>
        {updateMut.isSuccess && (
          <span className='text-sm text-green-600'>Saved</span>
        )}
        {updateMut.isError && (
          <span className='text-sm text-red-600'>
            {updateMut.error.message}
          </span>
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
