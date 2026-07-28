'use client';

import { useEffect, useState } from 'react';
import {
  useSiteConfig,
  useUpdateSiteConfig,
} from '@/app/(operational-dashboard)/api/services/client.content';
import { FormBuilder } from '@/app/(operational-dashboard)/components/form-builder';
import { LanguagesEditor } from '@/app/(operational-dashboard)/components/languages-editor';
import { LocaleTabs } from '@/app/(operational-dashboard)/components/locale-tabs';
import type { FieldSpec } from '@/app/(operational-dashboard)/templates/page-templates';
import type { SiteConfigRow } from '@/app/(operational-dashboard)/api/services/client.content';
import type { SiteConfigTranslations } from '@/app/(operational-dashboard)/lib/i18n';

// Translatable fields are rendered per-locale via LocaleTabs; non-translatable
// fields (logo, contactWhatsapp) stay always-visible above the tabs.
const TRANSLATABLE_FIELDS: FieldSpec[] = [
  { type: 'text', key: 'companyName', label: 'Company name' },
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
];

const NON_TRANSLATABLE_FIELDS: FieldSpec[] = [
  { type: 'image', key: 'logo', label: 'Logo' },
  { type: 'text', key: 'contactWhatsapp', label: 'Contact Whatsapp' },
];

export function ContentConfigEditor({ initial }: { initial?: SiteConfigRow }) {
  const { data } = useSiteConfig(initial);
  const config = data ?? initial;
  const updateMut = useUpdateSiteConfig();

  const [languages, setLanguages] = useState<string[]>(config?.languages ?? ['en', 'id']);
  const [defaultLanguage, setDefaultLanguage] = useState<string>(
    config?.defaultLanguage ?? 'en',
  );

  // Non-translatable
  const [logo, setLogo] = useState<string>(String(config?.logo ?? ''));
  const [contactWhatsapp, setContactWhatsapp] = useState<string>(
    String(config?.contactWhatsapp ?? ''),
  );

  // Base (default-language) translatable fields.
  const [base, setBase] = useState<Record<string, unknown>>({
    companyName: config?.companyName,
    navigations: config?.navigations ?? [],
    footerLinks: config?.footerLinks ?? [],
    footerText: config?.footerText ?? '',
  });

  // Per-non-default-locale overrides.
  const [translations, setTranslations] = useState<SiteConfigTranslations>(
    (config?.translations as SiteConfigTranslations) ?? {},
  );

  useEffect(() => {
    if (!config) return;
    setLanguages(config.languages ?? ['en', 'id']);
    setDefaultLanguage(config.defaultLanguage ?? 'en');
    setLogo(String(config.logo ?? ''));
    setContactWhatsapp(String(config.contactWhatsapp ?? ''));
    setBase({
      companyName: config.companyName,
      navigations: config.navigations ?? [],
      footerLinks: config.footerLinks ?? [],
      footerText: config.footerText ?? '',
    });
    setTranslations((config.translations as SiteConfigTranslations) ?? {});
  }, [config]);

  async function save() {
    await updateMut.mutateAsync({
      languages,
      defaultLanguage,
      logo: logo || null,
      contactWhatsapp: contactWhatsapp || null,
      companyName: String(base.companyName ?? '').trim() || 'Nutrina',
      navigations: (base.navigations as SiteConfigRow['navigations']) ?? [],
      footerLinks: (base.footerLinks as SiteConfigRow['footerLinks']) ?? [],
      footerText: (base.footerText as string) || null,
      translations,
    });
  }

  return (
    <div className='space-y-4'>
      <LanguagesEditor
        languages={languages}
        defaultLanguage={defaultLanguage}
        onChange={({ languages, defaultLanguage }) => {
          setLanguages(languages);
          setDefaultLanguage(defaultLanguage);
        }}
      />

      <div className='rounded-lg border bg-white p-4 space-y-4'>
        <FormBuilder
          fields={NON_TRANSLATABLE_FIELDS}
          value={{ logo, contactWhatsapp }}
          onChange={(v) => {
            setLogo((v.logo as string) ?? '');
            setContactWhatsapp((v.contactWhatsapp as string) ?? '');
          }}
        />

        <LocaleTabs
          locales={languages}
          defaultLanguage={defaultLanguage}
          base={base}
          translations={translations}
          onChange={({ base, translations }) => {
            setBase(base);
            setTranslations(translations);
          }}
          renderFields={(value, setValue) => (
            <FormBuilder
              fields={TRANSLATABLE_FIELDS}
              value={value}
              onChange={setValue}
            />
          )}
        />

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
