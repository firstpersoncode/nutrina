'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  resolveScreen,
  SCREENS,
  type Screen,
} from '@/app/(operational-dashboard)/components/sidebar';

const NAV_ITEMS: { screen: Screen; label: string; href: string }[] = (
  ['site', 'accounts', 'collection', 'orders'] as Screen[]
).map((screen) => ({ screen, ...SCREENS[screen] }));

export function TopNavbar() {
  const pathname = usePathname();
  const active = resolveScreen(pathname);

  return (
    <header className='flex h-12 shrink-0 items-center gap-1 border-b bg-white px-4'>
      {NAV_ITEMS.map((item) => {
        const isActive = active === item.screen;
        return (
          <Link
            key={item.screen}
            href={item.href}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              isActive
                ? 'bg-brand text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </header>
  );
}
