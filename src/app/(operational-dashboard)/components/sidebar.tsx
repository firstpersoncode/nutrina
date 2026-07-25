'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSignOut } from '@/app/(operational-dashboard)/api/services/client.auth';

interface NavItem {
  label: string;
  href: string;
  minLevel: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

// Access levels mirror OPERATIONAL_DASHBOARD.md.
const DASHBOARD: NavItem = { label: 'Dashboard', href: '/admin', minLevel: 0 };

const GROUPS: NavGroup[] = [
  {
    label: 'Users',
    items: [
      { label: 'Customers', href: '/admin/customers', minLevel: 1 },
      { label: 'Couriers', href: '/admin/couriers', minLevel: 1 },
      {
        label: 'Courier sign-in requests',
        href: '/admin/courier-signin-requests',
        minLevel: 1,
      },
    ],
  },
  {
    label: 'Operational',
    items: [
      { label: 'Orders', href: '/admin/orders', minLevel: 2 },
      { label: 'Deliveries', href: '/admin/deliveries', minLevel: 2 },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: 'Invoices', href: '/admin/payments', minLevel: 3 },
      // { label: 'Fulfillments', href: '/admin/fulfillments', minLevel: 2 },
      { label: 'Refunds', href: '/admin/refunds', minLevel: 3 },
      { label: 'Refund requests', href: '/admin/refund-requests', minLevel: 3 },
      // { label: 'Receipts', href: '/admin/receipts', minLevel: 3 },
      { label: 'Payment methods', href: '/admin/payment-methods', minLevel: 3 },
    ],
  },
  {
    label: 'Catalog',
    items: [
      { label: 'Products', href: '/admin/products', minLevel: 0 },
      { label: 'Promo', href: '/admin/promos', minLevel: 0 },
    ],
  },
  {
    label: 'CMS',
    items: [
      { label: 'Site config', href: '/admin/site-config', minLevel: 0 },
      { label: 'Pages', href: '/admin/pages', minLevel: 0 },
      { label: 'Blogs', href: '/admin/blogs', minLevel: 0 },
      { label: 'Features', href: '/admin/features', minLevel: 0 },
    ],
  },
];

function isActive(pathname: string, href: string): boolean {
  return href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
}

export function Sidebar({
  accessLevel,
  name,
  companyName = 'Nutrina',
  logo = null,
}: {
  accessLevel: number;
  name?: string;
  companyName?: string;
  logo?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useSignOut();

  // Only groups with at least one accessible item are shown.
  const groups = GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => accessLevel >= i.minLevel),
  })).filter((g) => g.items.length > 0);

  // A group is open by default if it contains the active page.
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      GROUPS.map((g) => [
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
        <div className='text-xs text-gray-500'>Operational dashboard</div>
      </div>

      <nav className='flex-1 space-y-2 overflow-y-auto p-2'>
        <ItemLink
          item={DASHBOARD}
          active={isActive(pathname, DASHBOARD.href)}
        />

        {groups.map((g) => {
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
