'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSignOut } from '@/app/(operational-dashboard)/api/services/client.auth';

export type Screen = 'store' | 'finance' | 'cms';

interface NavItem {
  label: string;
  href: string;
  minLevel: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const SCREENS: Record<Screen, { label: string; href: string }> = {
  store: { label: 'Store', href: '/admin/store' },
  finance: { label: 'Finance', href: '/admin/finance' },
  cms: { label: 'CMS', href: '/admin/cms' },
};

const SCREEN_GROUPS: Record<Screen, NavGroup[]> = {
  store: [
    {
      label: 'Users',
      items: [
        { label: 'Customers', href: '/admin/store/customers', minLevel: 1 },
        { label: 'Couriers', href: '/admin/store/couriers', minLevel: 1 },
        {
          label: 'Courier sign-in requests',
          href: '/admin/store/courier-signin-requests',
          minLevel: 1,
        },
      ],
    },
    {
      label: 'Catalog',
      items: [
        { label: 'Products', href: '/admin/store/products', minLevel: 0 },
        { label: 'Promo', href: '/admin/store/promos', minLevel: 0 },
      ],
    },
    {
      label: 'Orders',
      items: [
        { label: 'Orders', href: '/admin/store/orders', minLevel: 2 },
        { label: 'Deliveries', href: '/admin/store/deliveries', minLevel: 2 },
      ],
    },
  ],
  finance: [
    {
      label: 'Finance',
      items: [
        { label: 'Invoices', href: '/admin/finance/payments', minLevel: 3 },
        { label: 'Refunds', href: '/admin/finance/refunds', minLevel: 3 },
        {
          label: 'Refund requests',
          href: '/admin/finance/refund-requests',
          minLevel: 3,
        },
        {
          label: 'Payment methods',
          href: '/admin/finance/payment-methods',
          minLevel: 3,
        },
      ],
    },
  ],
  cms: [
    {
      label: 'CMS',
      items: [
        { label: 'Pages', href: '/admin/cms/pages', minLevel: 0 },
        { label: 'Blogs', href: '/admin/cms/blogs', minLevel: 0 },
        { label: 'Features', href: '/admin/cms/features', minLevel: 0 },
        { label: 'Site config', href: '/admin/cms/site-config', minLevel: 0 },
        { label: 'Admin config', href: '/admin/cms/admin-config', minLevel: 3 },
      ],
    },
  ],
};

function isActive(pathname: string, href: string): boolean {
  return href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
}

export function resolveScreen(pathname: string): Screen | null {
  if (pathname.startsWith('/admin/store')) return 'store';
  if (pathname.startsWith('/admin/finance')) return 'finance';
  if (pathname.startsWith('/admin/cms')) return 'cms';
  return null;
}

export function Sidebar({
  screen,
  accessLevel,
  name,
  companyName = 'Nutrina',
  logo = null,
}: {
  screen: Screen;
  accessLevel: number;
  name?: string;
  companyName?: string;
  logo?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useSignOut();

  const groupsDef = SCREEN_GROUPS[screen];

  // Only groups with at least one accessible item are shown.
  const groups = groupsDef
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => accessLevel >= i.minLevel),
    }))
    .filter((g) => g.items.length > 0);

  // A group is open by default if it contains the active page.
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      groupsDef.map((g) => [
        g.label,
        g.items.some((i) => isActive(pathname, i.href)),
      ]),
    ),
  );

  async function onSignOut() {
    await signOut.mutateAsync();
    router.replace('/admin/sign-in');
    router.refresh();
  }

  return (
    <aside className='flex w-64 shrink-0 flex-col border-r bg-white'>
      <div className='border-b p-4'>
        <div className='flex items-center gap-2 text-lg font-semibold text-brand-dark'>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={companyName} className='h-7 w-7 rounded object-contain' />
          ) : null}
          {companyName}
        </div>
        <div className='text-xs text-gray-500'>
          {SCREENS[screen].label} · Operational dashboard
        </div>
      </div>

      <nav className='flex-1 space-y-2 overflow-y-auto p-2'>
        {groups.length === 1
          ? groups[0].items.map((item) => (
              <ItemLink
                key={item.href}
                item={item}
                active={isActive(pathname, item.href)}
              />
            ))
          : groups.map((g) => {
              const isOpen = open[g.label] ?? false;
              return (
                <div key={g.label}>
                  <button
                    type='button'
                    onClick={() => setOpen((o) => ({ ...o, [g.label]: !isOpen }))}
                    className='flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 hover:bg-gray-100'
                  >
                    {g.label}
                    <span
                      className={`text-[10px] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    >
                      ▾
                    </span>
                  </button>
                  {isOpen && (
                    <div className='mt-1 space-y-1 pl-2'>
                      {g.items.map((item) => (
                        <ItemLink
                          key={item.href}
                          item={item}
                          active={isActive(pathname, item.href)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
      </nav>

      <div className='border-t p-4'>
        <div className='mb-2 text-sm font-medium'>{name ?? 'Admin'}</div>
        <div className='mb-3 text-xs text-gray-500'>
          Access level {accessLevel}
        </div>
        <button
          onClick={onSignOut}
          disabled={signOut.isPending}
          className='w-full rounded-md border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-60'
        >
          {signOut.isPending ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </aside>
  );
}

function ItemLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      className={`block rounded-md px-3 py-2 text-sm ${
        active ? 'bg-brand text-white' : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      {item.label}
    </Link>
  );
}
