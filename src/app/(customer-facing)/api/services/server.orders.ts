import {
  OrderAggregate,
  getOrderByInvoiceCode,
} from '@/app/(customer-facing)/api/repositories/orders';
import { getCustomerId } from '@/app/(customer-facing)/lib/customer-session';
import { cache } from 'react';

async function fetchOrderByCode(
  invoiceCode: string,
): Promise<OrderAggregate | null> {
  const customerId = await getCustomerId();
  if (!customerId) throw new Error('Not authenticated');

  const order = await getOrderByInvoiceCode(invoiceCode);
  if (!order || order.customerId !== customerId) return null;
  return order;
}

export const getOrderByCode = cache(async function getOrderByCode(
  invoiceCode: string,
): Promise<OrderAggregate> {
  const order = await fetchOrderByCode(invoiceCode);
  if (!order) throw new Error('Order not found');
  return order;
});

export const getOrderById = cache(async function getOrderById(
  orderId: string,
): Promise<OrderAggregate> {
  const order = await fetchOrderByCode(orderId);
  if (!order) throw new Error('Order not found');
  return order;
});
