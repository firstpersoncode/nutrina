'use client';

import { SUPPORTED_LOCALES, localeLabel } from '@/app/(operational-dashboard)/lib/i18n';

/**
 * Editor for the site-config `languages` list and `defaultLanguage`.
 * The default language must remain in the list; removing it is blocked.
 */
export function LanguagesEditor({
  languages,
  defaultLanguage,
  onChange,
}: {
  languages: string[];
  defaultLanguage: string;
  onChange: (next: {
    languages: string[];
    defaultLanguage: string;
  }) => void;
}) {
  const addable = SUPPORTED_LOCALES.filter((l) => !languages.includes(l.code));

  const add = (code: string) => {
    if (!code || languages.includes(code)) return;
    const next = [...languages, code];
    onChange({ languages: next, defaultLanguage });
  };
  const remove = (code: string) => {
    if (code === defaultLanguage) return;
    onChange({
      languages: languages.filter((l) => l !== code),
      defaultLanguage,
    });
  };
  const setDefault = (code: string) => {
    onChange({ languages, defaultLanguage: code });
  };

  return (
    <div className='rounded-lg border bg-white p-4 space-y-4'>
      <div>
        <div className='text-sm font-semibold uppercase text-gray-400'>
          Languages
        </div>
        <p className='mt-1 text-xs text-gray-500'>
          Add the languages your storefront should support. The default
          language's content is stored in each entity's base fields;
          others are stored as translations.
        </p>
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        {addable.length > 0 ? (
          <select
            className='input'
            value=''
            onChange={(e) => {
              add(e.target.value);
              e.target.value = '';
            }}
          >
            <option value=''>+ Add language…</option>
            {addable.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.code})
              </option>
            ))}
          </select>
        ) : (
          <span className='text-xs text-gray-400'>All known languages added.</span>
        )}
      </div>

      <div className='space-y-2'>
        {languages.map((code) => {
          const isDefault = code === defaultLanguage;
          return (
            <div
              key={code}
              className='flex items-center justify-between rounded-md border px-3 py-2'
            >
              <div className='flex items-center gap-3'>
                <label className='flex items-center gap-1.5 text-sm'>
                  <input
                    type='radio'
                    name='default-language'
                    checked={isDefault}
                    onChange={() => setDefault(code)}
                  />
                  <span className='font-medium'>{localeLabel(code)}</span>
                  <code className='text-xs text-gray-400'>{code}</code>
                  {isDefault && (
                    <span className='rounded bg-green-100 px-1.5 py-0.5 text-xs text-green-700'>
                      default
                    </span>
                  )}
                </label>
              </div>
              <button
                type='button'
                disabled={isDefault}
                onClick={() => remove(code)}
                className='text-xs text-red-600 hover:underline disabled:cursor-not-allowed disabled:text-gray-300'
              >
                Remove
              </button>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          max-width: 16rem;
          border: 1px solid #e5e7eb;
          border-radius: 0.375rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
      `}</style>
    </div>
  );
}
