'use client';

import { memo, useState } from 'react';
import { useRouter } from '@/app/(customer-facing)/i18n/navigation';
import { useCreateOrder } from '@/app/(customer-facing)/api/customer/orders/(routes)/client';

const DURATIONS = [
  { value: 'week', label: '1 week' },
  { value: '2weeks', label: '2 weeks' },
  { value: 'month', label: '1 month' },
  { value: 'months', label: 'N months' },
  { value: 'year', label: '1 year' },
] as const;

export const OrderForm = memo(function OrderForm({
  productId,
  ctaLabel = "Place order",
  invoicePath,
}: {
  productId: string;
  ctaLabel?: string;
  invoicePath: string;
}) {
  const router = useRouter();
  const createOrder = useCreateOrder();
  const [durationKind, setDurationKind] = useState<string>('week');
  const [durationN, setDurationN] = useState('3');
  const [startsAt, setStartsAt] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('08:00');
  const [note, setNote] = useState('');
  const pending = createOrder.isPending;
  const error = createOrder.error?.message ?? null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const { invoiceCode } = await createOrder.mutateAsync({
        productIds: [productId],
        durationKind: durationKind as
          | 'week'
          | '2weeks'
          | 'month'
          | 'months'
          | 'year',
        durationN: durationKind === 'months' ? Number(durationN) : undefined,
        startsAt: new Date(startsAt),
        deliveryTime,
        notes: note ? { [productId]: note } : undefined,
      });
      router.push(`${invoicePath}?code=${invoiceCode}`);
    } catch {
      // error surfaced via createOrder.error
    }
  }

  return (
    <form
      onSubmit={submit}
      className='space-y-4 rounded-lg border bg-white p-6'
    >
      <label className='block space-y-1'>
        <span className='text-sm font-medium'>Plan duration</span>
        <select
          className='input'
          value={durationKind}
          onChange={(e) => setDurationKind(e.target.value)}
        >
          {DURATIONS.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </label>

      {durationKind === 'months' && (
        <label className='block space-y-1'>
          <span className='text-sm font-medium'>Number of months</span>
          <input
            className='input'
            type='number'
            min={1}
            value={durationN}
            onChange={(e) => setDurationN(e.target.value)}
          />
        </label>
      )}

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <label className='block space-y-1'>
          <span className='text-sm font-medium'>Start date</span>
          <input
            className='input'
            type='date'
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            required
          />
        </label>
        <label className='block space-y-1'>
          <span className='text-sm font-medium'>Delivery time</span>
          <input
            className='input'
            type='time'
            value={deliveryTime}
            onChange={(e) => setDeliveryTime(e.target.value)}
            required
          />
        </label>
      </div>

      <label className='block space-y-1'>
        <span className='text-sm font-medium'>Note (optional)</span>
        <input
          className='input'
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder='e.g. no nuts'
        />
      </label>

      {error && <p className='text-sm text-red-600'>{error}</p>}

      <button
        disabled={pending}
        className='w-full rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark disabled:opacity-60'
      >
        {pending ? 'Placing order…' : ctaLabel}
      </button>
    </form>
  );
});
