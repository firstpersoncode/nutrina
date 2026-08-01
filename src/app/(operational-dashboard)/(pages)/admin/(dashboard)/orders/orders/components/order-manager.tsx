'use client';

import { useState } from 'react';
import { useOrderStore } from '@/app/(operational-dashboard)/stores/orders/context';
import { useOrders } from '@/app/(operational-dashboard)/api/admin/orders/(routes)/client';
import { useOrder } from '@/app/(operational-dashboard)/api/admin/orders/(routes)/[id]/client';
import { OrderActions } from './order-actions';
import {
  DataTable,
  type Column,
} from '@/app/(operational-dashboard)/components/data-table';
import { StatusBadge } from '@/app/(operational-dashboard)/components/status-badge';
import { Modal } from '@/app/(operational-dashboard)/components/modal';
import { SearchBar } from '@/app/(operational-dashboard)/components/search-bar';
import {
  idr,
  shortDate,
  dateTime,
} from '@/app/(operational-dashboard)/lib/format';
import { fileUrl } from '@/app/(operational-dashboard)/lib/env';
import { OrderLinkGenerator } from './order-link-generator';
import type { OrderListRow } from '@/app/(operational-dashboard)/api/admin/orders/(routes)/client';

export function OrderManager() {
  const store = useOrderStore();
  const query = useOrders(store.params);
  const [viewing, setViewing] = useState<string | null>(null);
  const result = query.data ?? store.initialData;

  const columns: Column<OrderListRow>[] = [
    {
      key: 'id',
      header: 'Order',
      render: (o) => <div className='font-medium'>{o.code}</div>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (o) => (
        <div>
          <div className='font-medium'>{o.customerName}</div>
          <div className='text-xs text-gray-500'>{o.customerEmail}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (o) => <StatusBadge status={o.status} />,
    },
    {
      key: 'total',
      header: 'Total',
      sortable: true,
      render: (o) => idr(o.total),
    },
    {
      key: 'startsAt',
      header: 'Starts',
      sortable: true,
      render: (o) => shortDate(o.startsAt),
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      render: (o) => shortDate(o.createdAt),
    },
  ];

  function toggleSort(key: string) {
    const next =
      store.params.sort === key && store.params.order === 'asc'
        ? 'desc'
        : 'asc';
    store.setSort(key, next);
  }

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-2'>
        <SearchBar
          initial={store.params.q}
          placeholder='Search order code, customer name or email…'
          onSearch={store.setSearch}
        />
        <select
          className='rounded-md border px-3 py-2 text-sm'
          value={store.params.filters?.status ?? ''}
          onChange={(e) =>
            store.setFilter('status', e.target.value || undefined)
          }
        >
          <option value=''>All statuses</option>
          <option value='pending'>pending</option>
          <option value='active'>active</option>
          <option value='completed'>completed</option>
          <option value='cancelled'>cancelled</option>
        </select>
        <OrderLinkGenerator />
      </div>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(o) => o.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage='No orders found.'
        actions={(o) => (
          <div className='flex justify-end gap-3'>
            <button
              onClick={() => setViewing(o.code ?? o.id)}
              className='text-sm text-brand-dark hover:underline'
            >
              View
            </button>
            <OrderActions code={o.code ?? o.id} status={o.status} />
          </div>
        )}
      />
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title='Order details'
      >
        {viewing && <OrderDetail code={viewing} />}
      </Modal>
    </div>
  );
}

function OrderDetail({ code }: { code: string }) {
  const { data: o, isLoading } = useOrder(code);
  if (isLoading || !o) return <p className='text-sm text-gray-500'>Loading…</p>;

  const any = o as any;
  return (
    <div className='space-y-4 text-sm'>
      <div className='flex items-center gap-3'>
        <span className='font-mono'>{any.code}</span>
        <StatusBadge status={any.status} />
        <div className='ml-auto'>
          <OrderActions code={any.code ?? any.id} status={any.status} />
        </div>
      </div>
      <div className='grid grid-cols-1 gap-1 md:grid-cols-2'>
        <div>
          <span className='text-gray-500'>Customer:</span> {any.customer?.name}{' '}
          · {any.customer?.phone}
        </div>
        <div>
          <span className='text-gray-500'>Plan:</span> {shortDate(any.startsAt)}{' '}
          – {shortDate(any.endsAt)}
        </div>
        <div>
          <span className='text-gray-500'>Delivery time:</span>{' '}
          {any.deliveryTime ?? '—'}
        </div>
        <div>
          <span className='text-gray-500'>Total:</span> {idr(any.total)}
          {any.promo ? ` · promo ${any.promo.code}` : ''}
        </div>
      </div>

      <Section title='Items'>
        {any.items.map((it: any) => (
          <Row
            key={it.id}
            l={
              <>
                {it.product?.code ? (
                  <a
                    href={`/admin/collection/products?code=${it.product.code}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='font-mono text-brand-dark hover:underline mr-2'
                  >
                    {it.product.code}
                  </a>
                ) : (
                  ''
                )}
                {it.product?.title ?? '—'}
              </>
            }
            r={idr(it.product?.price ?? 0)}
          />
        ))}
      </Section>

      <Section title='Payments'>
        {any.payments.map((p: any) => (
          <Row
            key={p.id}
            l={
              p.code ? (
                <a
                  href={`/admin/orders/invoices/${p.code}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='font-mono text-brand-dark hover:underline'
                >
                  {p.code}
                </a>
              ) : (
                '—'
              )
            }
            r={
              <span className='flex items-center gap-3'>
                {idr(p.total)}
                <StatusBadge status={p.status} />
              </span>
            }
          />
        ))}
      </Section>

      {any.refunds.length > 0 && (
        <Section title='Refunds'>
          {any.refunds.map((r: any) => (
            <Row
              key={r.id}
              l={
                r.code ? (
                  <a
                    href={`/admin/orders/refunds/${r.code}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='font-mono text-brand-dark hover:underline'
                  >
                    {r.code}
                  </a>
                ) : (
                  '—'
                )
              }
              r={
                <span className='flex items-center gap-3'>
                  {idr(r.total)}
                  <StatusBadge status={r.status} />
                </span>
              }
            />
          ))}
        </Section>
      )}

      <Section title='Fulfillment'>
        {any.fulfillments.length === 0 ? (
          <Empty />
        ) : (
          any.fulfillments.map((f: any) => (
            <div key={f.id} className='space-y-1'>
              <Row
                l={
                  f.code ? (
                    <a
                      href={`/admin/fulfillments/${f.code}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='font-mono text-brand-dark hover:underline'
                    >
                      {f.code}
                    </a>
                  ) : (
                    '—'
                  )
                }
                r={
                  <span className='flex items-center gap-3'>
                    <span className='text-xs text-gray-500'>
                      started {dateTime(f.startedAt)}
                    </span>
                    <StatusBadge status={f.status} />
                  </span>
                }
              />
              {f.paymentProofs?.map((pp: any) => (
                <a
                  key={pp.id}
                  href={fileUrl(pp.objectKey ?? pp.url)}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='block text-xs text-brand-dark hover:underline'
                >
                  Proof: {pp.fileName ?? 'image'}
                </a>
              ))}
            </div>
          ))
        )}
      </Section>

      {any.receipts.length > 0 && (
        <Section title='Receipt'>
          {any.receipts.map((rc: any) => (
            <div key={rc.id} className='space-y-1'>
              <Row
                l={
                  rc.code ? (
                    <a
                      href={`/admin/receipts/${rc.code}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='font-mono text-brand-dark hover:underline'
                    >
                      {rc.code}
                    </a>
                  ) : (
                    '—'
                  )
                }
                r={
                  <span className='flex items-center gap-3'>
                    <span className='text-xs text-gray-500'>
                      started {dateTime(rc.startedAt)}
                    </span>
                    <StatusBadge status={rc.status} />
                  </span>
                }
              />
              {rc.refundProofs?.map((pp: any) => (
                <a
                  key={pp.id}
                  href={fileUrl(pp.objectKey ?? pp.url)}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='block text-xs text-brand-dark hover:underline'
                >
                  Proof: {pp.fileName ?? 'image'}
                </a>
              ))}
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className='mb-1 text-xs font-semibold uppercase text-gray-400'>
        {title}
      </div>
      <div className='space-y-1 rounded border p-2'>{children}</div>
    </div>
  );
}
function Row({ l, r }: { l: React.ReactNode; r: React.ReactNode }) {
  return (
    <div className='flex items-center justify-between gap-3'>
      <span>{l}</span>
      <span>{r}</span>
    </div>
  );
}
function Empty() {
  return <span className='text-gray-400'>None</span>;
}
