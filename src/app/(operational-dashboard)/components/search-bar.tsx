'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * Toolbar search box for list managers. Submits on Enter/button; the Clear
 * button resets both the input and the active query.
 */
export function SearchBar({
  initial,
  placeholder = 'Search…',
  onSearch,
}: {
  initial?: string;
  placeholder?: string;
  onSearch: (q: string) => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial ?? '');

  useEffect(() => {
    setQ(initial ?? '');
  }, [initial]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(q.trim());
      }}
      className='flex flex-1 gap-2'
    >
      <input
        className='w-full max-w-sm rounded-md border px-3 py-2 text-sm outline-none focus:border-brand'
        placeholder={placeholder}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <button className='rounded-md border px-3 py-2 text-sm hover:bg-gray-50'>
        Search
      </button>
      {q && (
        <button
          type='button'
          onClick={() => {
            setQ('');
            onSearch('');
            router.push('/admin/collection/products');
          }}
          className='rounded-md border px-3 py-2 text-sm text-gray-500 hover:bg-gray-50'
        >
          Clear
        </button>
      )}
    </form>
  );
}
