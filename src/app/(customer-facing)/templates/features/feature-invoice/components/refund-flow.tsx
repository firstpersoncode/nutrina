'use client';

import { memo, useState } from 'react';
import { useRouter } from '@/app/(customer-facing)/i18n/navigation';
import { useMutateRefundRequest } from '@/app/(customer-facing)/api/customer/refunds/(routes)/request/client';
import { useMutateRefundVerify } from '@/app/(customer-facing)/api/customer/refunds/(routes)/verify/client';

type Phase = 'idle' | 'otp';

export const RefundFlow = memo(function RefundFlow({
  orderId,
  pendingRequest = false,
}: {
  orderId: string;
  // A request is already open (admin approved / awaiting OTP) → skip the reason
  // step and go straight to OTP entry.
  pendingRequest?: boolean;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>(pendingRequest ? 'otp' : 'idle');
  const [reason, setReason] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(
    pendingRequest
      ? 'Enter the OTP sent to your WhatsApp to confirm your refund request.'
      : null,
  );

  const requestRefund = useMutateRefundRequest();
  const verifyRefund = useMutateRefundVerify();

  async function request() {
    if (!reason.trim()) {
      setError('Please tell us the reason for the refund.');
      return;
    }
    if (!bankName.trim() || !bankAccount.trim() || !bankAccountName.trim()) {
      setError(
        'Please provide your bank name, account number, and beneficiary name.',
      );
      return;
    }
    setError(null);
    try {
      await requestRefund.mutateAsync({
        orderId,
        reason: reason.trim(),
        bankName: bankName.trim(),
        bankAccount: bankAccount.trim(),
        bankAccountName: bankAccountName.trim(),
      });
      setPhase('otp');
      setMessage(
        'Request received. An admin will send an OTP to your WhatsApp shortly — enter it below once you receive it.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    }
  }

  async function verify() {
    setError(null);
    try {
      await verifyRefund.mutateAsync({ orderId, code });
      setMessage('Refund requested. Our team will process it shortly.');
      setPhase('idle');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP');
    }
  }

  const pending = requestRefund.isPending || verifyRefund.isPending;

  return (
    <div className='rounded-lg border bg-white p-4'>
      <div className='mb-2 text-sm font-medium'>Need a refund?</div>
      {phase === 'idle' ? (
        <div className='space-y-2'>
          <textarea
            className='input w-full'
            rows={2}
            placeholder='Reason for refund'
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <input
            className='input w-full'
            placeholder='Bank name (e.g. BCA)'
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
          />
          <input
            className='input w-full'
            placeholder='Account number'
            value={bankAccount}
            onChange={(e) => setBankAccount(e.target.value)}
          />
          <input
            className='input w-full'
            placeholder='Beneficiary name (account holder)'
            value={bankAccountName}
            onChange={(e) => setBankAccountName(e.target.value)}
          />
          <button
            onClick={request}
            disabled={
              pending ||
              !reason.trim() ||
              !bankName.trim() ||
              !bankAccount.trim() ||
              !bankAccountName.trim()
            }
            className='rounded-md border border-brand px-4 py-2 text-sm font-medium text-brand-dark hover:bg-brand/5 disabled:opacity-60'
          >
            {pending ? 'Sending OTP…' : 'Request refund'}
          </button>
        </div>
      ) : (
        <div className='flex items-center gap-2'>
          <input
            className='input max-w-[10rem]'
            placeholder='OTP code'
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button
            onClick={verify}
            disabled={pending || code.length < 4}
            className='rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60'
          >
            {pending ? 'Verifying…' : 'Submit OTP'}
          </button>
        </div>
      )}
      {message && <p className='mt-2 text-sm text-green-700'>{message}</p>}
      {error && <p className='mt-2 text-sm text-red-600'>{error}</p>}
    </div>
  );
});
