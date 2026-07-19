// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import type { PaymentMethodRow } from '@/app/(customer-facing)/api/repositories/payment-methods';
import { HANDLER_GET as _listActivePaymentMethods } from '../(routes)/customer/server/v1/payment-methods/handler';
import { cache } from 'react';

// const basePath = "/v1/payment-methods"

export const listActivePaymentMethods = cache(
  async function listActivePaymentMethods(): Promise<PaymentMethodRow[]> {
    // const { methods } = await serverGet<{ methods: PaymentMethodRow[] }>(
    //   basePath,
    // );
    // return methods;

    return _listActivePaymentMethods();
  },
);
