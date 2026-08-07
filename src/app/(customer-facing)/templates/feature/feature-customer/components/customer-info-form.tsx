'use client';

import { memo, useEffect, useState } from 'react';
import { useRouter } from '@/app/(customer-facing)/i18n/navigation';
import { useSearchParams } from 'next/navigation';
import { safeInternalPath } from '../lib/safe-redirect';
import { PROVINCE_NAMES, citiesForProvince } from '@/app/(customer-facing)/lib/id-regions';
import { LocationPicker, type LatLng } from '@/app/(customer-facing)/components/location-picker';
import type { ResolvedLocation } from '@/app/(customer-facing)/components/location-map';
import {
  Customer,
  useMutateCustomer,
  useQueryCustomer,
} from '@/app/(customer-facing)/api/customer/customers/(routes)/client';
import { useMutateCreateAddress } from '@/app/(customer-facing)/api/customer/customers/(routes)/address/client';
import { useMutateUpdateAddress } from '@/app/(customer-facing)/api/customer/customers/(routes)/address/[id]/client';

export const CustomerInfoForm = memo(function CustomerInfoForm({
  customer: initialCustomer,
  ctaLabel,
}: {
  customer: Customer | null;
  ctaLabel: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const mutateCustomer = useMutateCustomer();
  const createAddress = useMutateCreateAddress();
  const updateAddress = useMutateUpdateAddress();
  const { data: me } = useQueryCustomer({
    initialData: { customer: initialCustomer },
  });
  const customer = me?.customer ?? null;

  // Identity
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  // Delivery address (the primary one; updated in place, or created if none)
  const [addressId, setAddressId] = useState<string | null>(null);
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [addr, setAddr] = useState('');
  const [loc, setLoc] = useState<LatLng | null>(null);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Prefill from the current customer + their primary address, once loaded.
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (customer && !prefilled) {
      setName(customer.name);
      setEmail(customer.email);
      setPhone(customer.phone);
      const primary =
        customer.addresses.find((a) => a.isPrimary) ?? customer.addresses[0];
      if (primary) {
        setAddressId(primary.id);
        setProvince(primary.province);
        setCity(primary.city);
        setAddr(primary.address);
        if (primary.lat != null && primary.lng != null) {
          setLoc({ lat: primary.lat, lng: primary.lng });
        }
      }
      setPrefilled(true);
    }
  }, [customer, prefilled]);

  // Replacing the location clears province/city (re-pick for the new spot);
  // the detailed address is prefilled from the map.
  function onPick(v: LatLng) {
    setLoc(v);
    setProvince('');
    setCity('');
  }
  function handleResolve(info: ResolvedLocation) {
    if (info.label) setAddr(info.label);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      // 1) identity (also establishes the customer cookie for new visitors)
      await mutateCustomer.mutateAsync({ name, email, phone });

      // 2) delivery address — update in place if it exists, else create
      const payload = {
        province,
        city,
        address: addr,
        lat: loc?.lat ?? null,
        lng: loc?.lng ?? null,
      };
      if (addressId) {
        await updateAddress.mutateAsync({ id: addressId, data: payload });
      } else {
        await createAddress.mutateAsync(payload);
      }

      setSaved(true);
      const back = params.get('redirect');
      if (back) {
        router.push(safeInternalPath(back, '/'));
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className='space-y-6'>
      {/* Your information */}
      <section className='space-y-4 rounded-lg border bg-white p-6'>
        <h2 className='text-lg font-semibold'>Your information</h2>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <input
            className='input'
            placeholder='Full name'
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
            placeholder='WhatsApp phone (+62…)'
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>
      </section>

      {/* Delivery address */}
      <section className='space-y-3 rounded-lg border bg-white p-6'>
        <h2 className='text-lg font-semibold'>Delivery address</h2>
        <div>
          <span className='mb-1 block text-sm font-medium'>
            Delivery location
          </span>
          <LocationPicker
            value={loc}
            onChange={onPick}
            onResolve={handleResolve}
          />
        </div>
        <p className='rounded-md bg-gray-50 p-2 text-xs text-gray-600'>
          Provide the detailed address of the location you selected on the map.
          We&apos;ve prefilled it from the map — edit to add street,
          building/house number, unit, and RT/RW. Select the province and city
          for the new spot.
        </p>
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
          <select
            className='input'
            value={province}
            onChange={(e) => {
              setProvince(e.target.value);
              setCity('');
            }}
            required
          >
            <option value=''>Select province…</option>
            {[...new Set([...PROVINCE_NAMES, province].filter(Boolean))].map(
              (p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ),
            )}
          </select>
          <select
            className='input'
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={!province}
            required
          >
            <option value=''>
              {province ? 'Select city…' : 'Select province first'}
            </option>
            {[
              ...new Set(
                [...citiesForProvince(province), city].filter(Boolean),
              ),
            ].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <textarea
          className='input'
          rows={3}
          placeholder='Detailed address (street, building/house no., unit, RT/RW, landmark)'
          value={addr}
          onChange={(e) => setAddr(e.target.value)}
          required
        />
      </section>

      {error && <p className='text-sm text-red-600'>{error}</p>}
      {saved && <p className='text-sm text-green-600'>Saved!</p>}

      <button
        disabled={pending}
        className='w-full rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark disabled:opacity-60 md:w-auto'
      >
        {pending ? 'Saving…' : ctaLabel}
      </button>
    </form>
  );
});
