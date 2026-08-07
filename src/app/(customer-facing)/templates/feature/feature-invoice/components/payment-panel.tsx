'use client';

import { memo, useEffect, useState } from 'react';
import { useMutatePaymentMethod } from '@/app/(customer-facing)/api/customer/payments/(routes)/method/client';
import { idr } from '@/app/(customer-facing)/lib/format';

interface Method {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  note: string | null;
}

function remaining(target: number, now: number) {
  const ms = Math.max(0, target - now);
  const s = Math.floor(ms / 1000);
  return {
    expired: ms <= 0,
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

function Countdown({ expiresAt }: { expiresAt: string }) {
  const target = new Date(expiresAt).getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const r = remaining(target, now);
  if (r.expired) {
    return <span className='font-semibold text-red-600'>Expired</span>;
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <span className='font-mono font-semibold text-brand-dark'>
      {r.d > 0 ? `${r.d}d ` : ''}
      {pad(r.h)}:{pad(r.m)}:{pad(r.s)}
    </span>
  );
}

export const PaymentPanel = memo(function PaymentPanel({
  orderId,
  total,
  expiresAt,
  selectedMethod,
  methods,
  proofWaLink,
}: {
  orderId: string;
  total: number;
  expiresAt: string | null;
  selectedMethod: string | null;
  methods: Method[];
  proofWaLink?: string;
}) {
  const [selected, setSelected] = useState<string | null>(selectedMethod);
  const pickMethod = useMutatePaymentMethod();
  const chosen = methods.find((m) => m.bankName === selected);

  async function pick(bankName: string) {
    setSelected(bankName);
    try {
      await pickMethod.mutateAsync({ orderId, method: bankName });
    } catch {
      /* selection is best-effort; proof still carries the invoice code */
    }
  }

  return (
    <div className='space-y-4 rounded-lg border bg-white p-4'>
      <div className='flex items-center justify-between'>
        <div>
          <div className='text-sm text-gray-500'>Total to pay</div>
          <div className='text-xl font-semibold'>{idr(total)}</div>
        </div>
        {expiresAt && (
          <div className='text-right'>
            <div className='text-sm text-gray-500'>Pay within</div>
            <Countdown expiresAt={expiresAt} />
          </div>
        )}
      </div>

      <div>
        <div className='mb-2 text-sm font-medium'>
          Select a bank to transfer to
        </div>
        {methods.length === 0 ? (
          <p className='text-sm text-gray-500'>
            No payment methods available. Please contact admin.
          </p>
        ) : (
          <div className='space-y-2'>
            {methods.map((m) => (
              <label
                key={m.id}
                className='flex items-start gap-3 rounded border p-3 text-sm'
              >
                <input
                  type='radio'
                  name='method'
                  checked={selected === m.bankName}
                  onChange={() => pick(m.bankName)}
                  className='mt-1'
                />
                <span>
                  <span className='font-medium'>{m.bankName}</span>
                  {selected === m.bankName && (
                    <span className='mt-1 block text-gray-600'>
                      {m.accountName} ·{' '}
                      <span className='font-mono'>{m.accountNumber}</span>
                      {m.note && (
                        <span className='block text-xs text-gray-400'>
                          {m.note}
                        </span>
                      )}
                    </span>
                  )}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {chosen && (
        <div className='rounded-md bg-brand/5 p-3 text-sm'>
          Transfer <strong>{idr(total)}</strong> to{' '}
          <strong>{chosen.bankName}</strong> — {chosen.accountName},{' '}
          <span className='font-mono'>{chosen.accountNumber}</span>. Then send
          your transfer proof to admin on WhatsApp.
        </div>
      )}

      {proofWaLink ? (
        <a
          href={proofWaLink}
          target='_blank'
          rel='noopener noreferrer'
          className='inline-block rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark'
        >
          Send payment proof on WhatsApp
        </a>
      ) : (
        <p className='text-sm text-gray-400'>Admin WhatsApp not configured.</p>
      )}
    </div>
  );
});
