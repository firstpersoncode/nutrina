'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSignOut } from '@/app/(operational-dashboard)/api/admin/admins/(routes)/client';

export type Screen = 'site' | 'accounts' | 'collection' | 'orders';

interface NavItem {
  label: string;
  href: string;
  minLevel: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export const SCREENS: Record<Screen, { label: string; href: string }> = {
  site: { label: 'Site', href: '/admin/site' },
  accounts: { label: 'Accounts', href: '/admin/accounts' },
  collection: { label: 'Collection', href: '/admin/collection' },
  orders: { label: 'Orders', href: '/admin/orders' },
};

const SCREEN_GROUPS: Record<Screen, NavGroup[]> = {
  site: [
    {
      label: 'Site',
      items: [
        { label: 'Site config', href: '/admin/site/site-config', minLevel: 0 },
        { label: 'Admin config', href: '/admin/site/admin-config', minLevel: 3 },
        {
          label: 'Payment methods',
          href: '/admin/site/payment-methods',
          minLevel: 3,
        },
      ],
    },
  ],
  accounts: [
    {
      label: 'Accounts',
      items: [
        { label: 'Customers', href: '/admin/accounts/customers', minLevel: 1 },
        { label: 'Couriers', href: '/admin/accounts/couriers', minLevel: 1 },
        {
          label: 'Courier sign-in requests',
          href: '/admin/accounts/courier-signin-requests',
          minLevel: 1,
        },
      ],
    },
  ],
  collection: [
    {
      label: 'Collection',
      items: [
        { label: 'Pages', href: '/admin/collection/pages', minLevel: 0 },
        { label: 'Blogs', href: '/admin/collection/blogs', minLevel: 0 },
        { label: 'Features', href: '/admin/collection/features', minLevel: 0 },
        { label: 'Products', href: '/admin/collection/products', minLevel: 0 },
        { label: 'Promo', href: '/admin/collection/promos', minLevel: 0 },
      ],
    },
  ],
  orders: [
    {
      label: 'Orders',
      items: [
        { label: 'Orders', href: '/admin/orders/orders', minLevel: 2 },
        { label: 'Invoices', href: '/admin/orders/invoices', minLevel: 3 },
        { label: 'Refunds', href: '/admin/orders/refunds', minLevel: 3 },
        {
          label: 'Refund requests',
          href: '/admin/orders/refund-requests',
          minLevel: 3,
        },
        { label: 'Deliveries', href: '/admin/orders/deliveries', minLevel: 2 },
      ],
    },
  ],
};

function isActive(pathname: string, href: string): boolean {
  return href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
}

export function resolveScreen(pathname: string): Screen | null {
  if (pathname.startsWith('/admin/site')) return 'site';
  if (pathname.startsWith('/admin/accounts')) return 'accounts';
  if (pathname.startsWith('/admin/collection')) return 'collection';
  if (pathname.startsWith('/admin/orders')) return 'orders';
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
