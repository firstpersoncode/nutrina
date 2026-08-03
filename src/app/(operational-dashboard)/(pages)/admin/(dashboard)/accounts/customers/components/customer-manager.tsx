'use client';

import { useEffect, useState } from 'react';
import { useCustomerStore } from '@/app/(operational-dashboard)/stores/customers/context';
import {
  useCustomers,
  useCreateCustomer,
} from '@/app/(operational-dashboard)/api/admin/customers/(routes)/client';
import {
  useCustomer,
  useUpdateCustomer,
  useDeleteCustomer,
} from '@/app/(operational-dashboard)/api/admin/customers/(routes)/[id]/client';
import {
  useGenerateLead,
  useGetLeadURL,
} from '@/app/(operational-dashboard)/api/admin/customers/(routes)/lead/client';
import {
  DataTable,
  type Column,
} from '@/app/(operational-dashboard)/components/data-table';
import { Modal } from '@/app/(operational-dashboard)/components/modal';
import { shortDate } from '@/app/(operational-dashboard)/lib/format';
import { publicEnv } from '@/app/(operational-dashboard)/lib/env';
import type { CustomerRow } from '@/app/(operational-dashboard)/api/admin/customers/(routes)/client';

export function CustomerManager({ canDelete }: { canDelete: boolean }) {
  const store = useCustomerStore();
  const query = useCustomers(store.params);
  const createMut = useCreateCustomer();
  const deleteMut = useDeleteCustomer();
  const leadMut = useGenerateLead();

  const [search, setSearch] = useState(store.params.q ?? '');
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<CustomerRow | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [leadUrl, setLeadUrl] = useState<string | null>(null);
  const [leadToken, setLeadToken] = useState<string | null>(null);

  const { data: selectedLeadUrl } = useGetLeadURL(leadToken);

  useEffect(() => {
    if (selectedLeadUrl) setLeadUrl(selectedLeadUrl.url);
  }, [selectedLeadUrl]);

  const result = query.data ??
    store.initialData ?? {
      data: [],
      page: store.params.page,
      pageSize: store.params.pageSize,
      total: 0,
      totalPages: 0,
    };

  const columns: Column<CustomerRow>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'phone', header: 'Phone' },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      render: (c) => shortDate(c.createdAt),
    },
  ];

  function toggleSort(col: string) {
    const next =
      store.params.sort === col && store.params.order === 'asc'
        ? 'desc'
        : 'asc';
    store.setSort(col, next);
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center gap-2'>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            store.setSearch(search);
          }}
          className='flex flex-1 gap-2'
        >
          <input
            className='w-full max-w-sm rounded-md border px-3 py-2 text-sm outline-none focus:border-brand'
            placeholder='Search name, email, or phone…'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className='rounded-md border px-3 py-2 text-sm hover:bg-gray-50'>
            Search
          </button>
        </form>
        <button
          onClick={async () => {
            const res = await leadMut.mutateAsync();
            setLeadUrl(res.url);
          }}
          disabled={leadMut.isPending}
          className='rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60'
        >
          {leadMut.isPending ? 'Generating…' : 'Generate info link'}
        </button>
        <button
          onClick={() => {
            setShowCreate((v) => !v);
            setEditing(null);
          }}
          className='rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark'
        >
          New customer
        </button>
      </div>

      <Modal
        open={!!leadUrl}
        onClose={() => setLeadUrl(null)}
        title='Lead info-capture link'
        maxWidth='max-w-lg'
      >
        <div className='space-y-2 text-sm'>
          <div className='break-all font-mono text-xs'>{leadUrl}</div>
          <button
            onClick={() => leadUrl && navigator.clipboard?.writeText(leadUrl)}
            className='rounded-md bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-dark'
          >
            Copy link
          </button>
          <p className='text-xs text-gray-500'>
            Send this to the customer in your WhatsApp chat. When they open it
            and submit the form, their details attach to this lead
            automatically.
          </p>
        </div>
      </Modal>

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title='New customer'
      >
        <CustomerForm
          pending={createMut.isPending}
          error={createMut.error?.message}
          onCancel={() => setShowCreate(false)}
          onSubmit={async (v) => {
            await createMut.mutateAsync(v);
            setShowCreate(false);
          }}
        />
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title='Edit customer'
      >
        {editing && (
          <EditCustomer customer={editing} onDone={() => setEditing(null)} />
        )}
      </Modal>

      <Modal
        open={!!viewingId}
        onClose={() => setViewingId(null)}
        title='Customer details'
      >
        {viewingId && <CustomerDetail id={viewingId} />}
      </Modal>

      <DataTable
        columns={columns}
        result={result}
        rowKey={(c) => c.id}
        sort={store.params.sort}
        order={store.params.order}
        onSort={toggleSort}
        onPage={store.setPage}
        emptyMessage='No customers found.'
        actions={(c) => (
          <div className='flex justify-end gap-3'>
            <button
              onClick={() => setViewingId(c.id)}
              className='text-sm text-gray-600 hover:underline'
            >
              View
            </button>
            {c.leadToken && (
              <button
                onClick={() => setLeadToken(c.leadToken)}
                className='text-sm text-gray-600 hover:underline'
              >
                Info link
              </button>
            )}
            <button
              onClick={() => {
                setEditing(c);
                setShowCreate(false);
              }}
              className='text-sm text-brand-dark hover:underline'
            >
              Edit
            </button>
            {canDelete && (
              <button
                onClick={() => {
                  if (confirm(`Delete ${c.name}?`)) deleteMut.mutate(c.id);
                }}
                className='text-sm text-red-600 hover:underline'
              >
                Delete
              </button>
            )}
          </div>
        )}
      />
      {deleteMut.isError && (
        <p className='text-sm text-red-600'>{deleteMut.error.message}</p>
      )}
    </div>
  );
}

function EditCustomer({
  customer,
  onDone,
}: {
  customer: CustomerRow;
  onDone: () => void;
}) {
  const updateMut = useUpdateCustomer(customer.id);
  return (
    <CustomerForm
      initial={customer}
      pending={updateMut.isPending}
      error={updateMut.error?.message}
      onCancel={onDone}
      onSubmit={async (v) => {
        await updateMut.mutateAsync(v);
        onDone();
      }}
    />
  );
}

function CustomerDetail({ id }: { id: string }) {
  const { data, isLoading } = useCustomer(id);
  return (
    <>
      {isLoading || !data ? (
        <p className='text-sm text-gray-500'>Loading…</p>
      ) : (
        <div className='space-y-3 text-sm'>
          <div>
            <span className='text-gray-500'>Name:</span> {data.name}
          </div>
          <div>
            <span className='text-gray-500'>Email:</span> {data.email}
          </div>
          <div>
            <span className='text-gray-500'>Phone:</span> {data.phone}
          </div>
          <div>
            <div className='mb-1 font-medium'>Addresses</div>
            {data.addresses.length === 0 ? (
              <p className='text-gray-400'>No addresses</p>
            ) : (
              <ul className='space-y-1'>
                {data.addresses.map((a) => (
                  <li key={a.id} className='rounded border p-2'>
                    {a.isPrimary && (
                      <span className='mr-2 rounded bg-brand px-1.5 py-0.5 text-xs text-white'>
                        primary
                      </span>
                    )}
                    {a.address}, {a.city}, {a.province}
                    {a.lat != null && a.lng != null && (
                      <span className='ml-2 text-xs text-gray-400'>
                        ({a.lat}, {a.lng})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function CustomerForm({
  initial,
  onSubmit,
  onCancel,
  pending,
  error,
}: {
  initial?: CustomerRow;
  onSubmit: (v: { name: string; email: string; phone: string }) => void;
  onCancel: () => void;
  pending: boolean;
  error?: string;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ name, email, phone });
      }}
      className='grid grid-cols-1 gap-3 rounded-lg border bg-white p-4 md:grid-cols-4'
    >
      <input
        className='input'
        placeholder='Name'
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        className='input'
        type='email'
        placeholder='Email'
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        className='input'
        placeholder='Phone (WhatsApp)'
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
      />
      <div className='flex gap-2'>
        <button
          disabled={pending}
          className='rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60'
        >
          {pending ? 'Saving…' : initial ? 'Update' : 'Create'}
        </button>
        <button
          type='button'
          onClick={onCancel}
          className='rounded-md border px-4 py-2 text-sm hover:bg-gray-50'
        >
          Cancel
        </button>
      </div>
      {error && <p className='col-span-full text-sm text-red-600'>{error}</p>}
    </form>
  );
}
