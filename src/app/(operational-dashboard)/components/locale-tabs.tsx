'use client';

import { useState } from 'react';
import { localeLabel } from '@/app/(operational-dashboard)/lib/i18n';

/**
 * Tabbed editor for translatable content. Renders one tab per configured
 * language; the **default** tab edits the entity's base value, every other
 * tab edits `translations[locale]`. `onChange` emits the updated base value
 * and translations map.
 *
 * Generic over the per-locale value shape so it works for both content
 * entities (`ContentTranslations`) and site config (`SiteConfigTranslations`).
 */
export function LocaleTabs<TValue extends Record<string, unknown>>({
  locales,
  defaultLanguage,
  base,
  translations,
  onChange,
  renderFields,
}: {
  locales: string[];
  defaultLanguage: string;
  base: TValue;
  translations: Record<string, TValue>;
  onChange: (next: { base: TValue; translations: Record<string, TValue> }) => void;
  renderFields: (
    value: TValue,
    setValue: (v: TValue) => void,
    locale: string,
  ) => React.ReactNode;
}) {
  const [active, setActive] = useState(defaultLanguage);
  const otherLocales = locales.filter((l) => l !== defaultLanguage);
  const ordered = [defaultLanguage, ...otherLocales];

  const isDefault = active === defaultLanguage;
  const current = (isDefault ? base : translations[active]) ?? ({} as TValue);

  const setCurrent = (v: TValue) => {
    if (isDefault) {
      onChange({ base: v, translations });
    } else {
      onChange({ base, translations: { ...translations, [active]: v } });
    }
  };

  return (
    <div className='rounded-lg border'>
      <div className='flex flex-wrap gap-1 border-b bg-gray-50 p-2'>
        {ordered.map((l) => (
          <button
            key={l}
            type='button'
            onClick={() => setActive(l)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              active === l
                ? 'bg-brand text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {localeLabel(l)}
            {l === defaultLanguage ? ' (default)' : ''}
          </button>
        ))}
      </div>
      <div className='p-3'>
        {!isDefault && (
          <p className='mb-3 text-xs text-gray-400'>
            Leave a field empty to fall back to the default language.
          </p>
        )}
        {renderFields(current, setCurrent, active)}
      </div>
    </div>
  );
}
