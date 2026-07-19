// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
// import { getCustomerId } from '@/app/(customer-facing)/lib/customer-session';
import { OrderAggregate } from '@/app/(customer-facing)/api/repositories/orders';
import { HANDLER_GET as _getOrderByCode } from '../(routes)/customer/server/v1/orders/[invoiceCode]/handler';
import { cache } from 'react';

// const basePath = "/v1/orders"

export const getOrderByCode = cache(async function getOrderByCode(
  invoiceCode: string,
): Promise<OrderAggregate> {
  // const customerId = await getCustomerId();
  // if (!customerId) throw new Error('Not authenticated');
  //
  // const res = await serverGet<{ order: OrderAggregate }>(
  //   `${basePath}/${encodeURIComponent(invoiceCode)}`,
  // );
  // return res.order;

  const order = await _getOrderByCode(invoiceCode);
  if (!order) throw new Error('Order not found');
  return order;
});

export const getOrderById = cache(async function getOrderById(
  orderId: string,
): Promise<OrderAggregate> {
  // const customerId = await getCustomerId();
  // if (!customerId) throw new Error('Not authenticated');
  //
  // const res = await serverGet<{ order: OrderAggregate }>(
  //   `${basePath}/${encodeURIComponent(orderId)}`,
  // );
  // return res.order;

  const order = await _getOrderByCode(orderId);
  if (!order) throw new Error('Order not found');
  return order;
});
